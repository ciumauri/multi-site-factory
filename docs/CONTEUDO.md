# Gestão de conteúdo — Multi-Site Factory

Painel **único** para todos os sites: **Decap CMS** em `/admin`, alimentado pelos mesmos arquivos MDX que o Astro publica.

```
┌─────────────────────────────────────────────────────────┐
│  /admin  (Decap CMS — um login, todos os sites)        │
└──────────────────────────┬──────────────────────────────┘
                           │ commit no GitHub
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

**Produção:** `https://{qualquer-domínio-do-deploy}/admin`  
(ex.: `https://universoprive.com.br/admin`)

O painel é o mesmo em todos os domínios — lista **FinOps Pro**, **Universo Privê**, **TechCorp**, etc.

`/admin` está com `noindex` e bloqueado em `robots.txt`.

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

O erro **"Not Found" em `api.netlify.com/auth`** acontece quando o CMS tenta usar Netlify sem você estar na Netlify. Este projeto usa **OAuth no próprio domínio** (`/api/cms-auth` e `/api/cms-callback`).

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
| `CMS_GITHUB_BRANCH` | `dev` |

Faça **Redeploy** após salvar.

#### 2.3 Config gerada

Após `npm run generate-cms`, o `public/admin/config.yml` deve conter:

```yaml
backend:
  name: github
  repo: ciumauri/multi-site-factory
  branch: dev
  base_url: https://finopspro.com.br
  auth_endpoint: api/cms-auth
```

O login em `https://finopspro.com.br/admin` (ou qualquer domínio do deploy) abrirá o GitHub em `finopspro.com.br/api/cms-auth`, **não** `api.netlify.com`.

**Permissão:** o usuário GitHub precisa ter **write** no repositório `ciumauri/multi-site-factory`.

**Branch:** `CMS_GITHUB_BRANCH` na Vercel deve ser a branch real do repo (`dev` ou `main`). Se o login concluir mas o painel ficar vazio ou voltar ao login, confira se a branch em `public/admin/config.yml` existe no GitHub.

#### Login trava em “Entrar com o GitHub”

Se o GitHub autorizou mas a tela do CMS não muda:

1. Permita **pop-ups** para `finopspro.com.br`
2. Use Chrome ou Edge (Firefox às vezes bloqueia `window.opener`)
3. Feche o popup “Login concluído” manualmente e recarregue `/admin`
4. Confira se `CMS_GITHUB_BRANCH` na Vercel = branch do repositório
5. Após deploy com a correção de OAuth, limpe cache do site e tente de novo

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
| Corpo | Markdown/MDX (componentes React avançados exigem edição no IDE) |

Template de referência: `docs/templates/blog-post.mdx`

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
| `CMS_GITHUB_BRANCH` | Branch dos posts (padrão: `dev`) |
| `PUBLIC_DEV_SITE_DOMAIN` | Site simulado em localhost |

---

## Limitações conhecidas

- **MDX com componentes** (calculadoras embutidas nos posts FinOps): editar no VS Code, não só no CMS.
- **Landing / páginas legais:** continuam em `.astro`; o CMS cobre o **blog**.
- **OAuth:** exige configuração única no GitHub; sem isso, use modo local (`cms:proxy`).

---

## Arquivos relacionados

| Arquivo | Função |
|---------|--------|
| `public/admin/index.html` | Entrada do Decap CMS |
| `public/admin/config.yml` | Gerado — coleções por site |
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
