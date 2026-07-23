# Estante do Clube de Leitura

App de indicações de leitura do grupo. Cada pessoa adiciona livros, marca como
_quero ler_ / _já li_, avalia com estrelas e deixa um comentário. Tudo fica
guardado no **Supabase** e sincroniza **em tempo real** entre todo mundo que
abrir o link.

**Stack:** Vite + React + TypeScript + Tailwind v4 + Supabase. Deploy na Vercel.

---

## Status atual

- ✅ **Supabase já criado e configurado** via MCP: projeto `estante-clube-leitura`
  (região São Paulo), tabelas `books` e `settings`, RLS, policies e realtime
  aplicados. Testado de ponta a ponta (adicionar, avaliar, sincronização ao vivo).
- ✅ **`.env.local` já preenchido** com a URL e a chave publishable do projeto —
  roda localmente com `npm run dev` sem mais nada.
- ⏳ **Falta só publicar na Vercel** (etapa 3 abaixo) e, por segurança, rotacionar
  o Personal Access Token do Supabase que foi usado para provisionar tudo.

> As etapas 1 e 2 abaixo ficam registradas como referência (e para recriar o
> banco do zero, se um dia precisar). Como já rodei elas por você, pode pular
> direto para a **etapa 3 (Vercel)**.

## Passo a passo (referência)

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
   tabelas `books` e `settings`, as permissões e liga o tempo real.
   > Deve aparecer “Success. No rows returned”. Pode rodar de novo sem
   > problema, é idempotente.
5. Agora pegue as credenciais: menu **Project Settings** (engrenagem) → **API**.
   Copie dois valores:
   - **Project URL** → vai em `VITE_SUPABASE_URL`
   - **Project API keys → `anon` `public`** → vai em `VITE_SUPABASE_ANON_KEY`

> **Sobre segurança:** este app não tem login. Qualquer pessoa com o link (e a
> chave `anon`, que é pública por natureza) pode ver e editar a estante — que é
> exatamente a proposta de um clube compartilhado. A chave `anon` pode aparecer
> no navegador sem problema; ela **não** dá acesso administrativo. Nunca use a
> chave `service_role` no front-end. Se um dia quiser restringir por login, é só
> trocar as _policies_ no `schema.sql`.

### 2. Rodar no seu computador

```bash
npm install
```

Crie o arquivo `.env.local` (já existe um em branco no projeto) e preencha com
os valores do passo 1.5:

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
  App.tsx                 estado, carregamento e realtime
  lib/
    supabase.ts           cliente Supabase (lê as env vars)
    api.ts                CRUD dos livros + nome do clube + realtime
    types.ts              tipos (Book, BookDraft)
  components/             Header, Toolbar, BookList/BookRow, modais, etc.
supabase/schema.sql       SQL para colar no painel do Supabase
```
