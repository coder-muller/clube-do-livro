-- ============================================================
--  Estante do Clube de Leitura — schema Supabase
--  Cole tudo isto no SQL Editor do Supabase e clique em "Run".
--  (Painel > SQL Editor > New query)
-- ============================================================

-- Extensão para gerar UUIDs (normalmente já vem habilitada).
create extension if not exists "pgcrypto";

-- ---------- Tabela de livros ----------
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

-- ---------- Tabela de configurações (nome do clube) ----------
create table if not exists public.settings (
  key   text primary key,
  value text
);

-- ============================================================
--  Segurança (RLS)
--  Sem login: qualquer pessoa com o link (e a chave pública anon)
--  pode ler e escrever. É a proposta de um clube compartilhado.
--  Se um dia quiser restringir, troque as policies abaixo por
--  regras baseadas em auth.uid().
-- ============================================================

alter table public.books    enable row level security;
alter table public.settings enable row level security;

-- Livros: leitura e escrita públicas.
drop policy if exists "public read books"   on public.books;
drop policy if exists "public insert books" on public.books;
drop policy if exists "public update books" on public.books;
drop policy if exists "public delete books" on public.books;

create policy "public read books"   on public.books for select using (true);
create policy "public insert books" on public.books for insert with check (true);
create policy "public update books" on public.books for update using (true) with check (true);
create policy "public delete books" on public.books for delete using (true);

-- Configurações: leitura e escrita públicas.
drop policy if exists "public read settings"  on public.settings;
drop policy if exists "public write settings" on public.settings;

create policy "public read settings"  on public.settings for select using (true);
create policy "public write settings" on public.settings for all    using (true) with check (true);

-- ============================================================
--  Realtime — para o grupo ver as mudanças ao vivo
--  (idempotente: pode rodar de novo sem erro)
-- ============================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'books'
  ) then
    alter publication supabase_realtime add table public.books;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'settings'
  ) then
    alter publication supabase_realtime add table public.settings;
  end if;
end $$;
