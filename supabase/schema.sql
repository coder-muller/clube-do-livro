-- ============================================================
--  Book Club — schema Supabase
--  Cole tudo isto no SQL Editor do Supabase e clique em "Run".
--  (Painel > SQL Editor > New query). É idempotente: pode rodar de novo.
-- ============================================================

create extension if not exists "pgcrypto" with schema extensions;

-- ============================================================
--  1. Estante de indicações
-- ============================================================

create table if not exists public.books (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  author     text not null,
  added_by   text not null,
  note       text default '',
  status     text not null default 'quero-ler'
             check (status in ('quero-ler', 'lido')),
  rating     int  not null default 0 check (rating between 0 and 5),
  created_at timestamptz not null default now()
);

-- Configurações do clube (hoje só o nome, sob a chave "club_name").
create table if not exists public.settings (
  key   text primary key,
  value text
);

-- ============================================================
--  2. Enquete de leitura
--  Uma enquete "ativa" por vez; as anteriores viram "arquivada" e
--  ficam guardadas com as respostas para a organizadora consultar.
-- ============================================================

create table if not exists public.polls (
  id          uuid primary key default gen_random_uuid(),
  book_title  text not null,
  book_author text not null default '',
  status      text not null default 'ativa'
              check (status in ('ativa', 'arquivada')),
  created_at  timestamptz not null default now(),
  archived_at timestamptz
);

-- Garante no banco (não só na tela) que existe no máximo uma rodada aberta.
create unique index if not exists polls_uma_ativa
  on public.polls (status) where status = 'ativa';

create table if not exists public.poll_options (
  id       uuid primary key default gen_random_uuid(),
  poll_id  uuid not null references public.polls(id) on delete cascade,
  label    text not null,
  position int  not null,
  -- Contagem mantida por gatilho: é o que o público lê para montar as barras,
  -- sem nunca tocar na tabela de respostas (que tem nome e telefone).
  total    int  not null default 0,
  unique (poll_id, position)
);

create table if not exists public.poll_responses (
  id         uuid primary key default gen_random_uuid(),
  poll_id    uuid not null references public.polls(id) on delete cascade,
  option_id  uuid not null references public.poll_options(id) on delete cascade,
  name       text not null,
  phone      text not null,          -- só dígitos, com DDD
  created_at timestamptz not null default now(),
  -- Uma resposta por WhatsApp em cada rodada: responder de novo substitui.
  unique (poll_id, phone)
);

create index if not exists poll_options_poll_idx   on public.poll_options(poll_id);
create index if not exists poll_responses_poll_idx on public.poll_responses(poll_id);

-- Senha da organizadora (hash bcrypt). Uma linha só.
create table if not exists public.organizer_auth (
  id            boolean primary key default true check (id),
  password_hash text not null,
  updated_at    timestamptz not null default now()
);

-- ---------- gatilho de contagem ----------
create or replace function public.poll_options_recount()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op in ('DELETE', 'UPDATE') then
    update public.poll_options set total = greatest(total - 1, 0)
     where id = old.option_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    update public.poll_options set total = total + 1
     where id = new.option_id;
  end if;
  return null;
end;
$$;

drop trigger if exists poll_responses_recount on public.poll_responses;
create trigger poll_responses_recount
after insert or update or delete on public.poll_responses
for each row execute function public.poll_options_recount();

-- ============================================================
--  3. Segurança (RLS)
--
--  books      → leitura e escrita públicas (é a proposta do clube).
--  settings   → leitura pública; escrita só pela organizadora (RPC).
--  polls      → leitura pública; escrita só pela organizadora (RPC).
--  responses  → NINGUÉM lê de fora. O público só enxerga os totais em
--               poll_options; nome e telefone saem apenas pela RPC com senha.
-- ============================================================

alter table public.books          enable row level security;
alter table public.settings       enable row level security;
alter table public.polls          enable row level security;
alter table public.poll_options   enable row level security;
alter table public.poll_responses enable row level security;
alter table public.organizer_auth enable row level security;

-- Livros: leitura e escrita públicas.
drop policy if exists "public read books"   on public.books;
drop policy if exists "public insert books" on public.books;
drop policy if exists "public update books" on public.books;
drop policy if exists "public delete books" on public.books;

create policy "public read books"   on public.books for select using (true);
create policy "public insert books" on public.books for insert with check (true);
create policy "public update books" on public.books for update using (true) with check (true);
create policy "public delete books" on public.books for delete using (true);

-- Configurações: leitura pública, escrita só via RPC da organizadora.
drop policy if exists "public read settings"  on public.settings;
drop policy if exists "public write settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
revoke insert, update, delete on public.settings from anon, authenticated;

-- Enquete: leitura pública (título, faixas e totais), escrita só via RPC.
drop policy if exists "public read polls"        on public.polls;
drop policy if exists "public read poll options" on public.poll_options;
create policy "public read polls"        on public.polls        for select using (true);
create policy "public read poll options" on public.poll_options for select using (true);
revoke insert, update, delete on public.polls        from anon, authenticated;
revoke insert, update, delete on public.poll_options from anon, authenticated;

-- Respostas e senha: sem policy nenhuma e sem privilégio direto.
revoke all on public.poll_responses from anon, authenticated;
revoke all on public.organizer_auth from anon, authenticated;

-- ============================================================
--  4. Funções (RPC)
--  Tudo que escreve na enquete passa por aqui. As funções rodam como
--  dona do banco (security definer), então a senha é conferida dentro
--  do Postgres — o app nunca recebe o hash nem consegue burlar.
-- ============================================================

-- Já existe senha cadastrada? (decide entre "criar senha" e "entrar")
create or replace function public.organizadora_tem_senha()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (select 1 from public.organizer_auth where id);
$$;

-- Primeiro acesso: define a senha enquanto não existe nenhuma.
create or replace function public.organizadora_definir_senha(p_senha text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if length(coalesce(p_senha, '')) < 6 then
    raise exception 'A senha precisa ter pelo menos 6 caracteres.';
  end if;
  if exists (select 1 from public.organizer_auth where id) then
    raise exception 'A senha da organizadora já foi definida.';
  end if;
  insert into public.organizer_auth (id, password_hash)
  values (true, crypt(p_senha, gen_salt('bf')));
  return true;
end;
$$;

-- Confere a senha. É o "login" e também o guarda das demais funções.
create or replace function public.organizadora_entrar(p_senha text)
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1 from public.organizer_auth
     where id and password_hash = crypt(coalesce(p_senha, ''), password_hash)
  );
$$;

create or replace function public.organizadora_trocar_senha(p_senha text, p_nova text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.organizadora_entrar(p_senha) then
    raise exception 'Senha atual incorreta.';
  end if;
  if length(coalesce(p_nova, '')) < 6 then
    raise exception 'A nova senha precisa ter pelo menos 6 caracteres.';
  end if;
  update public.organizer_auth
     set password_hash = crypt(p_nova, gen_salt('bf')), updated_at = now()
   where id;
  return true;
end;
$$;

-- Guarda interno: aborta se a senha não bater.
create or replace function public.organizadora_exige(p_senha text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.organizadora_entrar(p_senha) then
    raise exception 'Senha da organizadora inválida.' using errcode = '28000';
  end if;
end;
$$;

-- ---------- configuração da enquete ----------

-- Cria ou atualiza a enquete ativa. Recusa mudanças depois da primeira
-- resposta: a rodada fica congelada até a organizadora abrir uma nova.
create or replace function public.organizadora_salvar_enquete(
  p_senha   text,
  p_titulo  text,
  p_autor   text,
  p_opcoes  text[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_poll    uuid;
  v_limpas  text[];
  v_label   text;
  v_pos     int := 0;
begin
  perform public.organizadora_exige(p_senha);

  if btrim(coalesce(p_titulo, '')) = '' then
    raise exception 'Informe o título do livro.';
  end if;

  select array_agg(btrim(v) order by ord) into v_limpas
    from unnest(p_opcoes) with ordinality as t(v, ord)
   where btrim(v) <> '';

  if v_limpas is null or array_length(v_limpas, 1) < 2 then
    raise exception 'A enquete precisa de pelo menos duas faixas de progresso.';
  end if;

  select id into v_poll from public.polls where status = 'ativa';

  if v_poll is null then
    insert into public.polls (book_title, book_author)
    values (btrim(p_titulo), btrim(coalesce(p_autor, '')))
    returning id into v_poll;
  else
    if exists (select 1 from public.poll_responses where poll_id = v_poll) then
      raise exception 'A rodada já tem respostas. Comece uma rodada nova para mudar a enquete.';
    end if;
    update public.polls
       set book_title  = btrim(p_titulo),
           book_author = btrim(coalesce(p_autor, ''))
     where id = v_poll;
    delete from public.poll_options where poll_id = v_poll;
  end if;

  foreach v_label in array v_limpas loop
    v_pos := v_pos + 1;
    insert into public.poll_options (poll_id, label, position)
    values (v_poll, v_label, v_pos);
  end loop;

  return v_poll;
end;
$$;

-- Arquiva a rodada atual (respostas ficam guardadas no histórico).
create or replace function public.organizadora_nova_rodada(p_senha text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.organizadora_exige(p_senha);
  update public.polls
     set status = 'arquivada', archived_at = now()
   where status = 'ativa';
  return true;
end;
$$;

-- Nome do clube (mostrado no topo do app).
create or replace function public.organizadora_salvar_nome_clube(p_senha text, p_nome text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare v_nome text := btrim(coalesce(p_nome, ''));
begin
  perform public.organizadora_exige(p_senha);
  if v_nome = '' then
    raise exception 'Informe o nome do clube.';
  end if;
  insert into public.settings (key, value) values ('club_name', v_nome)
  on conflict (key) do update set value = excluded.value;
  return v_nome;
end;
$$;

-- ---------- leitura restrita ----------

-- Quem respondeu o quê, com telefone. Só sai daqui, só com senha.
create or replace function public.organizadora_respostas(
  p_senha   text,
  p_poll_id uuid default null
)
returns table (
  nome       text,
  telefone   text,
  faixa      text,
  respondida timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare v_poll uuid;
begin
  perform public.organizadora_exige(p_senha);
  v_poll := coalesce(p_poll_id, (select id from public.polls where status = 'ativa'));
  return query
    select r.name, r.phone, o.label, r.created_at
      from public.poll_responses r
      join public.poll_options o on o.id = r.option_id
     where r.poll_id = v_poll
     order by r.created_at desc;
end;
$$;

-- Rodadas anteriores, com o resultado final de cada uma.
create or replace function public.organizadora_historico(p_senha text)
returns table (
  id          uuid,
  book_title  text,
  book_author text,
  archived_at timestamptz,
  total       int,
  opcoes      jsonb
)
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.organizadora_exige(p_senha);
  return query
    select p.id, p.book_title, p.book_author, p.archived_at,
           coalesce((select sum(o.total)::int
                       from public.poll_options o where o.poll_id = p.id), 0),
           coalesce((select jsonb_agg(
                              jsonb_build_object('label', o.label, 'total', o.total)
                              order by o.position)
                       from public.poll_options o where o.poll_id = p.id), '[]'::jsonb)
      from public.polls p
     where p.status = 'arquivada'
     order by p.archived_at desc
     limit 20;
end;
$$;

-- ---------- resposta do visitante ----------

-- Registra (ou substitui) a resposta de um WhatsApp na rodada aberta.
create or replace function public.responder_enquete(
  p_nome     text,
  p_telefone text,
  p_opcao    uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_poll uuid;
  v_nome text := btrim(coalesce(p_nome, ''));
  v_tel  text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g');
  v_id   uuid;
begin
  if v_nome = '' then
    raise exception 'Informe seu nome.';
  end if;
  if length(v_tel) not between 10 and 11 then
    raise exception 'Informe um WhatsApp válido, com DDD.';
  end if;

  select o.poll_id into v_poll
    from public.poll_options o
    join public.polls p on p.id = o.poll_id and p.status = 'ativa'
   where o.id = p_opcao;

  if v_poll is null then
    raise exception 'Essa enquete não está mais aberta.';
  end if;

  -- Mesmo número respondendo de novo: a resposta antiga sai, a nova entra.
  delete from public.poll_responses where poll_id = v_poll and phone = v_tel;

  insert into public.poll_responses (poll_id, option_id, name, phone)
  values (v_poll, p_opcao, left(v_nome, 40), v_tel)
  returning id into v_id;

  return v_id;
end;
$$;

-- Só o app (anon) precisa chamar as funções públicas; os guardas internos, não.
revoke execute on function public.organizadora_exige(text)  from public, anon, authenticated;
revoke execute on function public.poll_options_recount()    from public, anon, authenticated;

-- ============================================================
--  5. Realtime — o grupo vê as mudanças ao vivo
--  Só as tabelas públicas entram: as respostas com telefone ficam de fora.
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array['books', 'settings', 'polls', 'poll_options'] loop
    if not exists (
      select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
