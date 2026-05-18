# SEO orgânico — multi-site-factory

Guia de como o SEO técnico e editorial funciona neste monorepo Astro multi-domínio.

## Visão geral

Cada domínio (`finopspro.com.br`, `universoprive.com.br`, etc.) compartilha o mesmo deploy, mas:

- **Conteúdo** filtrado por `contentFolder` em `src/sites/config.ts`
- **Metadados** (canonical, OG, JSON-LD) usam a origem `https://{domain}`
- **Sitemap e robots** gerados por host em tempo de execução

## URLs automáticas por domínio

| URL | Descrição |
|-----|-----------|
| `/sitemap.xml` | Lista de páginas indexáveis do site atual |
| `/robots.txt` | Regras + link para o sitemap |
| `/rss.xml` | Feed RSS do blog do site |

### Search Console (Google)

1. **Verificação da propriedade** — no Universo Privê, use **registro TXT no DNS** (já configurado). Não é necessário meta tag no HTML.
2. **Sitemap** — em *Sitemaps*, envie: `https://universoprive.com.br/sitemap.xml`
3. **Inspeção** — após o deploy, teste uma URL (ex.: home e um post do blog).

## O que está implementado

### Técnico (código)

- `link rel="canonical"` em todas as páginas
- Open Graph e Twitter Card com URLs absolutas
- JSON-LD em grafo (`@graph`): `WebSite` + extras por página
- Posts do blog: `BlogPosting`, `BreadcrumbList`, `og:type=article`, datas `article:published_time` / `modified`
- Breadcrumbs visuais (`SeoBreadcrumbs.astro`) + schema
- RSS por domínio (`/rss.xml`)
- Rotas **somente FinOps** (`/calculadora`, `/comparar/*`) retornam **404** em outros sites (evita indexação cruzada)
- Posts com `noindex: true` no frontmatter ficam fora do sitemap e do RSS
- `preconnect` para Google Fonts

### Por site (`src/sites/config.ts`)

```ts
seo: {
  defaultOgImage: "/og/universoprive.png", // 1200×630 em /public
  googleSiteVerification: "...",          // opcional (Tag HTML)
}
```

## Imagens Open Graph

Coloque PNG/JPG **1200×630 px** em `public/og/`:

| Arquivo | Site |
|---------|------|
| `public/og/universoprive.png` | Universo Privê |
| `public/og/finops.png` | FinOps Pro |
| `public/og/techcorp.png` | TechCorp |

Enquanto o arquivo não existir, o layout usa `/favicon.svg` como fallback (funciona, mas não é ideal para redes sociais).

### Imagem por artigo (opcional)

No frontmatter do MDX:

```yaml
---
title: "Título"
description: "Descrição"
pubDate: 2026-01-15
image: /og/posts/meu-artigo.png
updatedDate: 2026-02-01  # opcional
noindex: false             # true = rascunho, fora do sitemap
---
```

## Gestão de conteúdo

Posts de todos os sites são editados no **mesmo painel**: `/admin` (Decap CMS).  
Ver **[docs/CONTEUDO.md](CONTEUDO.md)** — setup GitHub OAuth, fluxo editorial, novos sites.

## Conteúdo editorial (orgânico)

O ranking depende de qualidade e volume, não só de técnica.

| Site | Estratégia |
|------|------------|
| **FinOps Pro** | Long-tail AWS/EC2; posts gerados com `npm run sync-prices` + MDX; ferramentas (`/calculadora`, `/comparar`) |
| **Universo Privê** | Poucos artigos curados; landing + lista de seleção; expandir com `npm run generate-prive` **com revisão humana** |
| **TechCorp** | Adicionar pasta `src/content/blog/techcorp/` e posts |

Boas práticas:

- Um tema principal por artigo, título claro, `description` única (150–160 caracteres)
- Links internos entre posts relacionados (já há bloco “Artigos Relacionados”)
- Evitar conteúdo duplicado ou genérico em massa sem edição

## Desenvolvimento local

```bash
# Simular o Privê em localhost
PUBLIC_DEV_SITE_DOMAIN=universoprive.com.br npm run dev
```

Testar:

```bash
curl -H "Host: universoprive.com.br" http://localhost:4321/robots.txt
curl -H "Host: universoprive.com.br" http://localhost:4321/sitemap.xml
```

## Variáveis de ambiente

Ver `.env.example`. Resumo:

| Variável | Uso |
|----------|-----|
| `PUBLIC_DEV_SITE_DOMAIN` | Site exibido em `localhost` |
| `PUBLIC_GOOGLE_SITE_VERIFICATION_*` | Só se usar verificação por **Tag HTML** (FinOps/TechCorp) |

## Arquivos principais

| Arquivo | Função |
|---------|--------|
| `src/lib/seo.ts` | Sitemap, robots, JSON-LD, RSS, rotas FinOps |
| `src/middleware.ts` | Domínio → `siteConfig`; bloqueio de rotas |
| `src/layouts/BaseLayout.astro` | Meta tags globais |
| `src/pages/sitemap.xml.ts` | Endpoint sitemap |
| `src/pages/robots.txt.ts` | Endpoint robots |
| `src/pages/rss.xml.ts` | Feed RSS |
| `src/content.config.ts` | Schema do blog (`image`, `noindex`, etc.) |

## Checklist pós-deploy

- [ ] Enviar `sitemap.xml` no Search Console
- [ ] Subir imagens OG em `public/og/`
- [ ] Inspecionar URL da home e de 1–2 posts
- [ ] Confirmar que `/calculadora` no domínio Privê retorna 404
- [ ] (Opcional) Configurar GA4 via tag manager — ainda não está no código

## Próximos passos recomendados

1. Imagens OG reais por site e por post pilares  
2. Textos completos em `/privacidade` e `/termos` (LGPD / confiança)  
3. Core Web Vitals: otimizar fontes (self-host) e imagens WebP na landing  
4. Google Analytics 4 para medir tráfego orgânico  
5. Conteúdo curado regular no blog Privê (qualidade > quantidade)
