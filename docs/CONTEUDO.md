# Gestão de conteúdo — Multi-Site Factory

Painel **único** para todos os sites: **Decap CMS** em `/admin`, alimentado pelos mesmos arquivos MDX que o Astro publica.

```
┌─────────────────────────────────────────────────────────┐
│  /admin  →  Entrar com GitHub (mesma aba, sem popup)   │
└──────────────────────────┬──────────────────────────────┘
                           │ OAuth → commit no GitHub
                           ▼
┌─────────────────────────────────────────────────────────┐
│  src/content/blog/{finops|prive|techcorp}/*.mdx        │
└──────────────────────────┬──────────────────────────────┘
                           │ deploy Vercel
                           ▼
┌─────────────────────────────────────────────────────────┐
│  finopspro.com.br │ universoprive.com.br │ …           │
└─────────────────────────────────────────────────────────┘
```

## Por que este modelo

| Requisito | Solução |
|-----------|---------|
| **Um CMS para todos os sites** | Uma URL `/admin`, uma coleção por site (gerada automaticamente) |
| **Fábrica de blogs** | Novo site em `config.ts` → `npm run generate-cms` → nova aba no painel |
| **Sem banco de posts** | Git = fonte da verdade; preview/deploy na Vercel |
| **SEO já integrado** | Mesmos campos do `content.config.ts` (sitemap, schema, `noindex`) |

Scripts automatizados (preços AWS, posts EC2) **continuam** gerando MDX no Git; o CMS edita e cria posts **manualmente** em qualquer site.

---

## Acesso ao painel

**Produção:** `https://finopspro.com.br/admin` (recomendado para o CMS)

O painel é o mesmo em todos os domínios — lista **FinOps Pro**, **Universo Privê**, **TechCorp**, etc.

### Como entrar

1. Abra **`https://finopspro.com.br/admin`** (ou o domínio do deploy + `/admin`)
2. Na **tela preta inicial**, clique em **Entrar com GitHub**
3. Autorize no GitHub na mesma aba
4. Você volta ao `/admin` com o painel Decap (FinOps Pro, Universo Privê, TechCorp…)

**Importante:** ignore o botão “Entrar com GitHub” que o Decap mostra depois (popup interno). O login correto é **só** o da tela preta, antes do Decap carregar.

`/admin` está com `noindex` e bloqueado em `robots.txt`.

---

## Como funciona o login (OAuth redirect)

O popup padrão do Decap perde a conexão com o painel após o redirect do GitHub. Por isso o login usa **redirect na mesma aba**:

```mermaid
sequenceDiagram
  participant U as Usuário
  participant A as /admin
  participant Auth as /api/cms-auth
  participant GH as GitHub
  participant CB as /api/cms-callback

  U->>A: Abre /admin
  A->>U: Tela "Entrar com GitHub"
  U->>Auth: ?flow=redirect
  Auth->>GH: Autorizar app
  GH->>CB: code OAuth
  CB->>CB: Token + perfil GitHub
  CB->>U: Salva decap-cms-user + redirect /admin
  U->>A: Decap já autenticado
```

| Etapa | URL / ação |
|-------|------------|
| 1 | `/admin` — `public/admin/index.html` só carrega o Decap se já houver sessão |
| 2 | `/api/cms-auth?flow=redirect` — redireciona ao GitHub |
| 3 | `/api/cms-callback` — troca `code` por token, grava `localStorage` (`decap-cms-user`) |
| 4 | `/admin/` — Decap lê a sessão e lista os sites |

Arquivos: `src/pages/api/cms-auth.ts`, `src/pages/api/cms-callback.ts`, `src/lib/cms-oauth.ts`.

---

## Configuração inicial (uma vez)

### 1. Regenerar config do CMS

Sempre que adicionar um site em `src/sites/config.ts`:

```bash
npm run generate-cms
```

Isso atualiza `public/admin/config.yml` (commitar o arquivo gerado).

Também roda automaticamente em `npm run dev` e `npm run build`.

### 2. Autenticação GitHub (produção — Vercel)

OAuth roda no **seu domínio** (Vercel), não na Netlify.

#### 2.1 Criar OAuth App no GitHub

1. GitHub → **Settings** → **Developer settings** → **OAuth Apps** → **New OAuth App**
2. **Application name:** `Multi-Site Factory CMS`
3. **Homepage URL:** `https://finopspro.com.br`
4. **Authorization callback URL:**  
   `https://finopspro.com.br/api/cms-callback`
5. (Opcional, dev local) adicione também:  
   `http://localhost:4321/api/cms-callback`
6. Crie o app e gere um **Client Secret**

#### 2.2 Variáveis na Vercel

No projeto Vercel → **Settings** → **Environment Variables**:

| Variável | Valor |
|----------|--------|
| `GITHUB_OAUTH_CLIENT_ID` | Client ID do passo acima |
| `GITHUB_OAUTH_CLIENT_SECRET` | Client Secret |
| `CMS_OAUTH_BASE_URL` | `https://finopspro.com.br` |
| `CMS_GITHUB_REPO` | `ciumauri/multi-site-factory` |
| `CMS_GITHUB_BRANCH` | `main` (branch padrão do repositório) |

Faça **Redeploy** após salvar.

#### 2.3 Config gerada

Após `npm run generate-cms`, confira `public/admin/config.yml`:

```yaml
backend:
  name: github
  repo: ciumauri/multi-site-factory
  branch: main
  base_url: https://finopspro.com.br
  auth_endpoint: api/cms-auth
```

**Permissão:** conta GitHub com **write** em `ciumauri/multi-site-factory`.

#### Problemas de login

| Sintoma | O que verificar |
|---------|------------------|
| 404 em `api.netlify.com` | Deploy antigo; faça redeploy com a versão atual |
| GitHub 404 no authorize | `GITHUB_OAUTH_CLIENT_ID` errado (não use o Client Secret no lugar do ID) |
| Volta à tela de login | `CMS_GITHUB_BRANCH` ≠ branch real; ou sem permissão no repo |
| Popup “volte ao /admin” | Normal se abriu o popup do Decap — feche e use o botão da **tela preta** |

### 3. Desenvolvimento local (sem OAuth)

Terminal 1 — proxy do CMS:

```bash
npm run cms:proxy
```

Em `public/admin/config.yml`, descomente temporariamente:

```yaml
local_backend: true
```

Terminal 2 — site:

```bash
PUBLIC_DEV_SITE_DOMAIN=universoprive.com.br npm run dev
```

Abra `http://localhost:4321/admin` — edições vão para arquivos locais (sem push).

**Antes do commit**, comente `local_backend` de novo.

---

## Fluxo editorial

### Criar post

1. `/admin` → escolha o site (ex. **Universo Privê**)
2. **New Post** → preencha título, descrição, data, tags, corpo
3. **Rascunho:** marque **“Rascunho (não indexar)”** (`noindex: true`)
4. Salvar → commit no GitHub → deploy automático (Vercel)

### Publicar

1. Desmarque **Rascunho**
2. Confira `pubDate`
3. (Opcional) envie imagem em **Imagem de capa** → salva em `public/images/{site}/posts/`
4. Salvar → após deploy, URL em `/blog/{slug}`

### Posts gerados por script (FinOps)

Arquivos criados por `npm run sync-prices` ou geradores EC2 aparecem no CMS **somente leitura/edição** — não é obrigatório passar pelo painel.

---

## Campos do post (todos os sites)

| Campo | Uso |
|-------|-----|
| `title` | H1 e `<title>` |
| `description` | Meta description / OG |
| `pubDate` | Data de publicação |
| `updatedDate` | Opcional; schema `dateModified` |
| `image` | Capa e OG do artigo |
| `tags` | Filtros no blog + SEO interno |
| `cloudProvider` | Badge FinOps (opcional no Privê) |
| `noindex` | `true` = rascunho (fora do sitemap) |
| `qualityChecklist` | Checklist no CMS (8 itens) antes de desmarcar rascunho |
| `linkedInShareText` | Texto customizado para publicar no LinkedIn |
| Corpo | Markdown/MDX (componentes React avançados exigem edição no IDE) |

Template de referência: `docs/templates/blog-post.mdx`

### Checklist de qualidade (CMS)

No painel Decap, expanda **Checklist antes de publicar** e marque os 8 itens. Só então desative **Rascunho (não indexar)**. Isso não altera o site automaticamente — é controle editorial para engajamento e AdSense.

### Newsletter no blog

O formulário no final de `/blog` envia para `POST /api/subscribe`, grava o lead no Supabase e dispara e-mail de boas-vindas (Resend) conforme o site (FinOps vs Privê).

Se o insert falhar por coluna ausente, rode no Supabase:

```sql
ALTER TABLE leads ADD COLUMN IF NOT EXISTS site_id TEXT;
```

---

## Adicionar um novo site à fábrica

1. Entrada em `src/sites/config.ts`
2. `npm run generate-site <domain> <name> <theme>` (cria pasta de blog)
3. `npm run generate-cms` (nova coleção no `/admin`)
4. Commit + deploy
5. Enviar sitemap do novo domínio no Search Console (`docs/SEO.md`)

---

## Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `CMS_GITHUB_REPO` | `owner/repo` (padrão: `ciumauri/multi-site-factory`) |
| `CMS_GITHUB_BRANCH` | Branch dos commits do CMS (padrão: `main`) |
| `CMS_OAUTH_BASE_URL` | Domínio do OAuth (ex.: `https://finopspro.com.br`) |
| `GITHUB_OAUTH_CLIENT_ID` | OAuth App GitHub |
| `GITHUB_OAUTH_CLIENT_SECRET` | Secret (só na Vercel, nunca no Git) |
| `PUBLIC_DEV_SITE_DOMAIN` | Site simulado em localhost |

---

## Limitações conhecidas

- **MDX com componentes** (calculadoras embutidas nos posts FinOps): editar no VS Code, não só no CMS.
- **Landing / páginas legais:** continuam em `.astro`; o CMS cobre o **blog**.
- **Logout:** use “Logout” no Decap; para trocar de conta, limpe o site data do navegador ou `localStorage` → `decap-cms-user`.

---

## Arquivos relacionados

| Arquivo | Função |
|---------|--------|
| `public/admin/index.html` | Tela de login + carrega Decap se há sessão |
| `public/admin/config.yml` | Gerado — coleções por site |
| `src/lib/cms-oauth.ts` | Token GitHub, sessão Decap, HTML de bootstrap |
| `src/pages/api/cms-auth.ts` | Início OAuth (`?flow=redirect`) |
| `src/pages/api/cms-callback.ts` | Callback GitHub → sessão |
| `scripts/generate-cms-config.ts` | Gerador da fábrica |
| `src/content.config.ts` | Schema validado no build |
| `docs/SEO.md` | Sitemap, Search Console, OG |

---

## Comandos úteis

```bash
npm run generate-cms    # Atualiza config após mudar sites
npm run cms:proxy       # Backend local do Decap
npm run dev             # Site + CMS config regenerado
npm run generate-prive  # Script de ideias de posts (revisar no CMS/Git)
```
