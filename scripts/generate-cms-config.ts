#!/usr/bin/env tsx
/**
 * Gera public/admin/config.yml a partir de src/sites/config.ts
 * Uma coleção de blog por site — painel único em /admin
 */
import fs from "fs";
import path from "path";
import { getAllSites } from "../src/sites/config";

/** Tags padrão (sugestão no CMS). O widget aceita texto livre — select fixo
 *  rejeitava entradas com tags novas (EFS, Storage, CloudWatch…) e o filtro
 *  "Rascunhos" ficava vazio. */
const DEFAULT_TAGS_BY_SITE: Record<string, string[]> = {
  finops: ["AWS", "FinOps", "Cost Optimization"],
  prive: ["Luxo", "Destinos", "Lifestyle"],
  techcorp: ["Tecnologia", "Cloud", "DevOps"],
};

const repo =
  process.env.CMS_GITHUB_REPO?.trim() ||
  process.env.GITHUB_REPOSITORY?.trim() ||
  "ciumauri/multi-site-factory";

/** Branch do conteúdo no GitHub — não usar VERCEL_GIT_COMMIT_REF (evita loop CMS/deploy em previews). */
const branch = process.env.CMS_GITHUB_BRANCH?.trim() || "main";

const oauthBaseUrl = (
  process.env.CMS_OAUTH_BASE_URL?.trim() || "https://finopspro.com.br"
).replace(/\/$/, "");

function blogFields(siteId: string, contentFolder: string): string {
  const tags = DEFAULT_TAGS_BY_SITE[siteId] ?? ["Geral"];

  return `      - label: "Título"
        name: title
        widget: "string"
        hint: "Promessa clara: número, %, ferramenta ou resultado (ex.: reduzir 40% em Lambda)"
      - label: "Descrição (SEO)"
        name: description
        widget: "text"
        hint: "150–160 caracteres; vira gancho no Google e no LinkedIn se o MDX tiver código"
      - label: "Data de publicação"
        name: pubDate
        widget: "datetime"
        date_format: "YYYY-MM-DD"
        time_format: false
        default: ""
      - label: "Última atualização"
        name: updatedDate
        widget: "datetime"
        required: false
        date_format: "YYYY-MM-DD"
        time_format: false
      - label: "Imagem de capa / OG"
        name: image
        widget: "image"
        required: false
        media_folder: "public/images/${contentFolder}/posts"
        public_folder: "/images/${contentFolder}/posts"
      - label: "Tags"
        name: tags
        widget: "list"
        allow_add: true
        default: ["${tags[0]}"]
        field:
          label: "Tag"
          name: tag
          widget: "string"
          hint: "Texto livre (ex.: EFS, CloudWatch, Storage)"
      - label: "Nome do autor (opcional)"
        name: authorName
        widget: "string"
        required: false
        hint: "Vazio = redator padrão do site (página /autor)"
      - label: "Bio do autor neste post (opcional)"
        name: authorBio
        widget: "text"
        required: false
      - label: "Texto para LinkedIn (opcional)"
        name: linkedInShareText
        widget: "text"
        required: false
        hint: "Substitui o rascunho automático (título + início + link). Deixe vazio para gerar automaticamente."
      - label: "Provedor / categoria (FinOps)"
        name: cloudProvider
        widget: "string"
        required: false
        hint: "Ex.: AWS, Multi-Cloud — deixe vazio no Privê"
      - label: "Checklist antes de publicar"
        name: qualityChecklist
        widget: "object"
        collapsed: true
        required: false
        fields:
          - { label: "Título com promessa clara", name: clearTitle, widget: boolean, default: false }
          - { label: "Descrição SEO 150–160 caracteres", name: seoDescription, widget: boolean, default: false }
          - { label: "1º parágrafo em prosa (sem import/código)", name: proseIntro, widget: boolean, default: false }
          - { label: "Um CTA claro no artigo", name: singleCta, widget: boolean, default: false }
          - { label: "Conteúdo útil (~1500+ palavras)", name: minLength, widget: boolean, default: false }
          - { label: "Imagem OG (post pilar)", name: ogImageIfPillar, widget: boolean, default: false }
          - { label: "2–3 tags corretas", name: tagsSet, widget: boolean, default: false }
          - { label: "LinkedIn planejado", name: linkedInPlanned, widget: boolean, default: false }
      - label: "Rascunho (não indexar)"
        name: noindex
        widget: "boolean"
        default: true
        hint: "Desmarque só com checklist completo — publicado entra no sitemap e no Google"
      - label: "Conteúdo"
        name: body
        widget: "markdown"`;
}

function buildConfig(): string {
  const sites = getAllSites();

  const collections = sites
    .map((site) => {
      const folder = `src/content/blog/${site.contentFolder}`;
      return `  - name: "blog-${site.id}"
    label: "${site.name}"
    label_singular: "Post — ${site.name}"
    description: "Blog em ${site.domain}"
    folder: "${folder}"
    path: "{slug}"
    create: true
    slug: "{{slug}}"
    extension: "mdx"
    format: "frontmatter"
    editor:
      preview: false
    summary: "{{title}} — {{pubDate}}"
    sortable_fields: ["pubDate", "title", "updatedDate", "noindex"]
    view_filters:
      # pattern como string: o Decap aplica RegExp(String(pattern)); boolean
      # puro falhava em alguns casos e o filtro "Rascunhos" ficava vazio.
      - label: Rascunhos
        field: noindex
        pattern: "true"
      - label: Publicados
        field: noindex
        pattern: "false"
    fields:
${blogFields(site.id, site.contentFolder)}`;
    })
    .join("\n");

  return `# Gerado por: npm run generate-cms — não edite manualmente
# Fonte: src/sites/config.ts

backend:
  name: github
  repo: ${repo}
  branch: ${branch}
  squash_merges: true
  # Login: use o botão em /admin (?flow=redirect) — não o popup do Decap
  base_url: ${oauthBaseUrl}
  auth_endpoint: api/cms-auth

# Desenvolvimento local: npx decap-server + local_backend: true (ver docs/CONTEUDO.md)
# local_backend: true

publish_mode: simple
media_folder: "public/images/uploads"
public_folder: "/images/uploads"

site_url: https://${sites[0]?.domain ?? "localhost"}
display_url: https://${sites[0]?.domain ?? "localhost"}
logo_url: /favicon.svg

locale: "pt"

collections:
${collections}
`;
}

const outDir = path.join(process.cwd(), "public/admin");
const outFile = path.join(outDir, "config.yml");

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const yaml = buildConfig();
fs.writeFileSync(outFile, yaml, "utf-8");

console.log(`✅ CMS config gerado: ${outFile}`);
console.log(`   Repositório: ${repo} @ ${branch}`);
console.log(`   Sites: ${getAllSites().map((s) => s.name).join(", ")}`);
