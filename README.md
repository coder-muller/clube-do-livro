# Book Club

App do clube de leitura do grupo, em três abas:

- **Indicações** — a estante. Cada pessoa adiciona livros, marca como _quero ler_
  / _já li_, avalia com estrelas e deixa um comentário.
- **Enquete** — a leitura da vez. Quem entra diz o nome e o WhatsApp e marca em
  que ponto do livro está; o grupo vê o progresso somado, em barras.
- **Organizadora** — área protegida por senha, onde se define o livro da vez, as
  faixas de progresso e o nome do clube, e se vê quem já respondeu.

Tudo fica guardado no **Supabase** e sincroniza **em tempo real** entre todo
mundo que abrir o link.

**Stack:** Vite + React + TypeScript + Tailwind v4 + Supabase. Deploy na Vercel.

---

## Como funcionam a enquete e a senha

**Uma rodada por vez.** A organizadora define o livro e as faixas ("0-100
páginas", "Terminei!"...). Assim que chega a primeira resposta, a enquete
congela — para mudar qualquer coisa é preciso **começar uma rodada nova**, que
arquiva a atual com as respostas dela e reabre o formulário já preenchido com o
livro e as faixas anteriores. As rodadas antigas ficam no histórico, visível só
para a organizadora.

**O WhatsApp é a identidade.** O número é guardado só com dígitos e serve para
substituir a resposta antiga quando a mesma pessoa marca outra faixa. Não existe
verificação por SMS: quem souber o número de outra pessoa consegue trocar a
resposta dela — aceitável para um grupo de amigas, e o caminho para apertar isso
seria um código por mensagem.

**Ninguém vê o telefone além da organizadora.** Isso não depende da tela: a
tabela `poll_responses` não tem policy nem privilégio para o papel anônimo, então
nome e telefone não saem do banco por nenhum caminho público. O que o grupo lê é
o total por faixa, mantido por gatilho em `poll_options`.

**A senha vive no Postgres, em hash bcrypt.** Não existe senha no código nem nas
variáveis de ambiente: enquanto o banco não tem nenhuma, a aba Organizadora
mostra a tela de _criar senha_ — quem chegar primeiro depois do deploy define. A
partir daí toda escrita passa por uma função `security definer` que confere a
senha dentro do banco. Uma vez destravada, a senha fica no navegador do aparelho
e sai no botão **Sair**.

---

## Passo a passo

São três etapas: **(1)** criar o banco no Supabase, **(2)** rodar localmente,
**(3)** publicar na Vercel.

### 1. Supabase (o banco de dados)

1. Acesse <https://supabase.com> e crie uma conta (pode entrar com o GitHub).
2. Clique em **New project**. Dê um nome (ex: `estante-clube`), escolha uma
   senha para o banco (guarde-a) e a região mais próxima (ex: _South America
   (São Paulo)_). Clique em **Create new project** e espere ~1 min.
3. No menu lateral, abra **SQL Editor** → **New query**.
4. Abra o arquivo [`supabase/schema.sql`](supabase/schema.sql) deste projeto,
   **copie todo o conteúdo**, cole no editor e clique em **Run**. Isso cria as
   tabelas, as funções da enquete, as permissões e liga o tempo real.
   > Deve aparecer “Success. No rows returned”. Pode rodar de novo sem
   > problema, é idempotente.
5. Agora pegue as credenciais: menu **Project Settings** (engrenagem) → **API**.
   Copie dois valores:
   - **Project URL** → vai em `VITE_SUPABASE_URL`
   - **Project API keys → `anon` `public`** → vai em `VITE_SUPABASE_ANON_KEY`

> **Sobre segurança:** a estante não tem login — qualquer pessoa com o link (e a
> chave `anon`, que é pública por natureza) pode ver e adicionar livros, que é a
> proposta de um clube compartilhado. A enquete e a área da organizadora são a
> exceção: escrita e leitura de contatos passam por funções com senha, como
> descrito acima. A chave `anon` pode aparecer no navegador sem problema; ela
> **não** dá acesso administrativo. Nunca use a chave `service_role` no
> front-end.

### 2. Rodar no seu computador

```bash
npm install
```

Crie o arquivo `.env.local` e preencha com os valores do passo 1.5:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
```

Depois:

```bash
npm run dev
```

Abra o endereço que aparecer (ex: <http://localhost:5173>). Adicione um livro —
ele aparece na hora. Abra o mesmo endereço em outra aba/celular e veja
atualizar sozinho. 🎉

### 3. Publicar na Vercel

**Opção recomendada (via GitHub):**

1. Suba este projeto para um repositório no GitHub.
2. Em <https://vercel.com>, clique em **Add New → Project** e importe o
   repositório. A Vercel detecta o Vite sozinho (build `npm run build`, saída
   `dist`) — não precisa mudar nada.
3. Antes de clicar em **Deploy**, abra **Environment Variables** e adicione as
   **mesmas duas** variáveis do `.env.local`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   > Importante: o Vite “embute” essas variáveis no momento do build. Se você
   > adicioná-las depois, é só clicar em **Redeploy**.
4. Clique em **Deploy**. Em ~1 min você recebe um link público — mande no grupo.
5. Abra a aba **Organizadora** e crie a senha antes de divulgar o link.

**Alternativa (via terminal):** instale a CLI com `npm i -g vercel`, rode
`vercel` na pasta do projeto e, quando pedir, configure as duas variáveis de
ambiente (ou adicione-as no painel depois com `vercel env add`).

---

## Comandos

| Comando           | O que faz                                  |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Servidor de desenvolvimento (com HMR)      |
| `npm run build`   | Type-check + build de produção em `dist/`  |
| `npm run preview` | Serve o build de produção localmente       |

## Estrutura

```
src/
  App.tsx                 carregamento, realtime e a casca das três abas
  tabs/
    IndicacoesTab.tsx     a estante
    EnqueteTab.tsx        responder a enquete + progresso do grupo
    OrganizadoraTab.tsx   área com senha
  lib/
    supabase.ts           cliente Supabase (lê as env vars)
    api.ts                CRUD dos livros + nome do clube + realtime
    poll.ts               enquete, respostas e RPCs da organizadora
    phone.ts              máscara e validação do WhatsApp
    local.ts              o que fica guardado no navegador
    tabs.ts               navegação por hash (#/enquete)
    types.ts              tipos compartilhados
  components/             cabeçalho, abas, cards, modais, formulários
supabase/schema.sql       SQL completo para colar no painel do Supabase
```
