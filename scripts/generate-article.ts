/**
 * Máquina de artigos long-form (formato "Automarticles"):
 * outline → seções em lotes → FAQ → imagens → MDX com quality gate.
 *
 * Uso:
 *   npm run generate-article -- --site finops                  # próxima pauta da fila
 *   npm run generate-article -- --site finops --topic "EFS na AWS: custos e boas práticas"
 *   npm run generate-article -- --site finops --count 3        # consome 3 pautas
 *   npm run generate-article -- --site finops --sections 30    # artigo mais curto
 *
 * Requer no .env: GROQ_API_KEY e/ou GEMINI_API_KEY (texto) e GEMINI_API_KEY (imagens).
 * O post nasce com noindex: true (rascunho) — revisar e publicar no /admin.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITES_CONFIG, type SiteConfig } from "../src/sites/config";
import { generateText, parseJsonResponse } from "./lib/llm";
import { generateAndSaveImage } from "./lib/images";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// CLI e configuração
// ---------------------------------------------------------------------------

interface CliArgs {
  site: string;
  topic?: string;
  count: number;
  sections: number;
  skipImages: boolean;
}

function parseArgs(): CliArgs {
  const argv = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  return {
    site: get("--site") ?? "finops",
    topic: get("--topic"),
    count: Number(get("--count") ?? 1),
    sections: Number(get("--sections") ?? 45),
    skipImages: argv.includes("--skip-images"),
  };
}

function findSite(siteId: string): SiteConfig {
  const site = Object.values(SITES_CONFIG).find((s) => s.id === siteId);
  if (!site) {
    const ids = Object.values(SITES_CONFIG).map((s) => s.id).join(", ");
    throw new Error(`Site "${siteId}" não encontrado. Disponíveis: ${ids}`);
  }
  return site;
}

// ---------------------------------------------------------------------------
// Fila de pautas (topics/{site}.json)
// ---------------------------------------------------------------------------

interface Topic {
  keyword: string;
  title?: string;
  angle?: string;
  tags?: string[];
  /** Data de publicação (YYYY-MM-DD). Se omitida, sorteia nos últimos ~90 dias. */
  pubDate?: string;
  status?: "pending" | "done";
  slug?: string;
}

function topicsPath(siteId: string): string {
  return path.join(ROOT, "topics", `${siteId}.json`);
}

function loadTopics(siteId: string): Topic[] {
  const file = topicsPath(siteId);
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf8")) as Topic[];
}

function saveTopics(siteId: string, topics: Topic[]): void {
  fs.writeFileSync(topicsPath(siteId), JSON.stringify(topics, null, 2) + "\n");
}

// ---------------------------------------------------------------------------
// Contexto do site: posts existentes para links internos
// ---------------------------------------------------------------------------

interface ExistingPost {
  slug: string;
  title: string;
}

function listExistingPosts(contentFolder: string): ExistingPost[] {
  const dir = path.join(ROOT, "src", "content", "blog", contentFolder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const title = raw.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? f;
      return { slug: f.replace(/\.mdx$/, ""), title };
    });
}

// ---------------------------------------------------------------------------
// Prompts
// ---------------------------------------------------------------------------

function personaSystem(site: SiteConfig): string {
  return [
    `Você é ${site.author.name}, autor do blog ${site.name} (${site.title}).`,
    `Bio: ${site.author.bio}`,
    "Escreve em português do Brasil, na PRIMEIRA PESSOA, com base em experiência real de projetos.",
    "Estilo: direto, prático, sem enrolação e sem clichês de IA ('no mundo atual', 'é importante ressaltar').",
    "Compartilha opiniões, erros que já cometeu e critérios de decisão que usa no dia a dia.",
    "Sempre que fizer sentido, traz contexto brasileiro (câmbio, região sa-east-1, empresas locais).",
    "Responde APENAS com o conteúdo pedido, sem comentários sobre a tarefa.",
  ].join("\n");
}

interface Outline {
  title: string;
  slug: string;
  description: string;
  tags: string[];
  coverImagePrompt: string;
  coverImageAlt: string;
  sections: string[];
  faqQuestions: string[];
}

async function generateOutline(
  site: SiteConfig,
  topic: Topic,
  sectionsCount: number,
): Promise<Outline> {
  const prompt = `
Planeje um artigo pilar extremamente completo para o blog ${site.name}.

Palavra-chave principal: "${topic.keyword}"
${topic.title ? `Título do artigo (USE EXATAMENTE ESTE no campo "title", só ajuste se passar de 65 caracteres): "${topic.title}"` : ""}
${topic.angle ? `Ângulo desejado: ${topic.angle}` : ""}

Regras do plano:
- Exatamente ${sectionsCount} seções H2, em sequência lógica: por que importa → conceitos →
  arquitetura/funcionamento → primeiros passos → exemplos práticos (vários) → custos/FinOps →
  desempenho → erros comuns → contexto brasileiro → checklists → como eu ensino/história de erro
  real → maturidade → conclusão.
- Títulos de seção específicos e variados, alguns em primeira pessoa (ex.: "Casos de uso que eu
  mais vejo no dia a dia", "Pequena história de um erro que ensina").
- A ÚLTIMA seção deve ser "Conclusão". NÃO inclua seção de FAQ (é gerada à parte).
- 5 perguntas frequentes reais que as pessoas pesquisam no Google sobre o tema.

Responda SOMENTE com JSON válido:
{
  "title": "título SEO com a palavra-chave (máx. 65 caracteres)",
  "slug": "slug-em-kebab-case-sem-acentos",
  "description": "meta description de 150 a 160 caracteres",
  "tags": ["3 a 5 tags"],
  "coverImagePrompt": "prompt em inglês para imagem de capa fotorrealista, sem texto na imagem",
  "coverImageAlt": "descrição da capa em português (alt text)",
  "sections": ["título H2 1", "título H2 2", "..."],
  "faqQuestions": ["pergunta 1", "...", "pergunta 5"]
}`.trim();

  const { content, provider } = await generateText(prompt, {
    system: personaSystem(site),
    task: "light",
    maxTokens: 4096,
    temperature: 0.8,
  });
  console.log(`  outline gerado via ${provider}`);
  const outline = parseJsonResponse<Outline>(content);

  if (!outline.sections?.length || !outline.title || !outline.slug) {
    throw new Error("Outline inválido (sem sections/title/slug)");
  }
  outline.slug = outline.slug
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return outline;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function generateSectionBatch(
  site: SiteConfig,
  outline: Outline,
  batch: string[],
  batchIndex: number,
  totalBatches: number,
  previousTail: string,
  internalLinks: ExistingPost[],
): Promise<string> {
  const linksBlock = internalLinks.length
    ? `Posts existentes no blog (use 1 link interno NESTE lote, formato [texto](/blog/slug), só se fizer sentido natural):\n${internalLinks
        .map((p) => `- /blog/${p.slug} — "${p.title}"`)
        .join("\n")}`
    : "Não há posts para linkar internamente.";

  const prompt = `
Artigo em andamento: "${outline.title}"
Este é o lote ${batchIndex + 1} de ${totalBatches}. Outline completo (para você manter coerência e NÃO repetir conteúdo de outras seções):
${outline.sections.map((s, i) => `${i + 1}. ${s}`).join("\n")}

${previousTail ? `Final do trecho anterior (continue a partir daqui, sem repetir):\n"""${previousTail}"""` : "Este é o início do artigo."}

Escreva AGORA apenas estas seções, nesta ordem, usando EXATAMENTE estes títulos como headings "## ":
${batch.map((s) => `## ${s}`).join("\n")}

Regras:
- 150 a 280 palavras por seção, em Markdown puro (sem H1, sem \`\`\`).
- Primeira pessoa, experiência prática, exemplos concretos (comandos, números, cenários).
- Use listas, e uma tabela Markdown quando comparar opções (no máximo 1 tabela por lote).
- Trechos de código somente quando agregarem (SQL, CLI, YAML) e curtos.
- ${linksBlock}
- Nunca invente links externos nem estatísticas com fonte específica.
- Não escreva introdução geral nem conclusão fora das seções pedidas.`.trim();

  const { content } = await generateText(prompt, {
    system: personaSystem(site),
    task: "heavy",
    maxTokens: 8192,
    temperature: 0.75,
  });
  return content.trim();
}

async function generateIntro(site: SiteConfig, outline: Outline): Promise<string> {
  const prompt = `
Escreva a introdução do artigo "${outline.title}" (2 parágrafos em prosa, 80 a 130 palavras no total).
Você é o AUTOR ESPECIALISTA falando com o leitor: abra com uma observação concreta da sua experiência
sobre o problema (ex.: um erro comum que você já viu em contas reais) e feche dizendo o que o leitor
vai aprender no guia. NÃO escreva na voz de quem tem dúvida ("quero entender", "estou preocupado").
Sem heading e sem markdown além de **negrito** ocasional.`.trim();
  const { content } = await generateText(prompt, {
    system: personaSystem(site),
    task: "light",
    maxTokens: 1024,
    temperature: 0.8,
  });
  return content.trim();
}

async function generateFaq(site: SiteConfig, outline: Outline): Promise<string> {
  const prompt = `
Escreva a seção final de perguntas frequentes do artigo "${outline.title}".
Comece com "## Perguntas frequentes" e responda cada pergunta abaixo com um heading "### " e 40 a 70 palavras de resposta direta:
${outline.faqQuestions.map((q) => `- ${q}`).join("\n")}`.trim();
  const { content } = await generateText(prompt, {
    system: personaSystem(site),
    task: "light",
    maxTokens: 2048,
    temperature: 0.7,
  });
  return content.trim();
}

// ---------------------------------------------------------------------------
// Quality gate
// ---------------------------------------------------------------------------

function countWords(markdown: string): number {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_>|`\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Remove links internos que apontem para slugs inexistentes (mantém o texto). */
function sanitizeInternalLinks(body: string, validSlugs: Set<string>): string {
  return body.replace(/\[([^\]]+)\]\(\/blog\/([a-z0-9-]+)\)/g, (full, text, slug) =>
    validSlugs.has(slug) ? full : text,
  );
}

interface QualityReport {
  words: number;
  headings: number;
  hasFaq: boolean;
  internalLinks: number;
  ok: boolean;
  problems: string[];
}

function runQualityGate(body: string, minSections: number): QualityReport {
  const words = countWords(body);
  const headings = (body.match(/^## /gm) ?? []).length;
  const hasFaq = /^## Perguntas frequentes/m.test(body);
  const internalLinks = (body.match(/\]\(\/blog\//g) ?? []).length;

  const problems: string[] = [];
  if (words < 2500) problems.push(`apenas ${words} palavras (mínimo rígido: 2500)`);
  if (headings < Math.floor(minSections * 0.8))
    problems.push(`apenas ${headings} seções H2 (esperado ~${minSections})`);
  if (!hasFaq) problems.push("sem seção de FAQ");

  return { words, headings, hasFaq, internalLinks, ok: problems.length === 0, problems };
}

// ---------------------------------------------------------------------------
// Montagem do MDX
// ---------------------------------------------------------------------------

function resolvePubDate(topic: Topic, usedDates: Set<string>): string {
  if (topic.pubDate && /^\d{4}-\d{2}-\d{2}$/.test(topic.pubDate)) {
    return topic.pubDate;
  }
  // Espalha datas pelos últimos ~100 dias, evitando colisão com posts da mesma leva.
  for (let attempt = 0; attempt < 40; attempt++) {
    const daysAgo = 7 + Math.floor(Math.random() * 93); // 7–99 dias atrás
    const d = new Date();
    d.setUTCHours(12, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - daysAgo);
    const iso = d.toISOString().split("T")[0];
    if (!usedDates.has(iso)) return iso;
  }
  return new Date().toISOString().split("T")[0];
}

function buildMdx(
  outline: Outline,
  intro: string,
  body: string,
  coverImage: string | null,
  pubDate: string,
): string {
  const esc = (s: string) => s.replace(/"/g, '\\"');

  const frontmatter = [
    "---",
    `title: "${esc(outline.title)}"`,
    `description: "${esc(outline.description)}"`,
    `pubDate: ${pubDate}`,
    ...(coverImage ? [`image: "${coverImage}"`] : []),
    `tags: [${outline.tags.map((t) => `"${esc(t)}"`).join(", ")}]`,
    "noindex: true",
    "qualityChecklist:",
    "  clearTitle: true",
    "  seoDescription: true",
    "  proseIntro: true",
    "  singleCta: false",
    "  minLength: true",
    `  ogImageIfPillar: ${coverImage ? "true" : "false"}`,
    "  tagsSet: true",
    "  linkedInPlanned: false",
    "---",
  ].join("\n");

  return `${frontmatter}\n\n${intro}\n\n${body}\n`;
}

// ---------------------------------------------------------------------------
// Pipeline de um artigo
// ---------------------------------------------------------------------------

async function generateArticle(
  site: SiteConfig,
  topic: Topic,
  sectionsCount: number,
  skipImages: boolean,
  usedDates: Set<string>,
): Promise<string> {
  console.log(`\n▶ Gerando artigo: "${topic.title ?? topic.keyword}" (${site.name})`);

  const existing = listExistingPosts(site.contentFolder);
  const outline = await generateOutline(site, topic, sectionsCount);
  if (topic.tags?.length) outline.tags = topic.tags;
  if (topic.title?.trim()) outline.title = topic.title.trim();
  const pubDate = resolvePubDate(topic, usedDates);
  usedDates.add(pubDate);
  console.log(`  título: ${outline.title}`);
  console.log(`  slug:   ${outline.slug} | ${outline.sections.length} seções | pubDate: ${pubDate}`);

  const intro = await generateIntro(site, outline);

  const batches = chunk(outline.sections, 6);
  const parts: string[] = [];
  for (let i = 0; i < batches.length; i++) {
    const previousTail = parts.length ? parts[parts.length - 1].slice(-700) : "";
    // Cada lote vê 4 posts existentes diferentes para distribuir links internos.
    const linksSlice = existing.slice((i * 4) % Math.max(existing.length, 1)).slice(0, 4);
    process.stdout.write(`  lote ${i + 1}/${batches.length}... `);
    const text = await generateSectionBatch(
      site,
      outline,
      batches[i],
      i,
      batches.length,
      previousTail,
      linksSlice,
    );
    parts.push(text);
    console.log(`ok (${countWords(text)} palavras)`);
  }

  const faq = await generateFaq(site, outline);
  let body = [...parts, faq].join("\n\n");

  const validSlugs = new Set(existing.map((p) => p.slug));
  body = sanitizeInternalLinks(body, validSlugs);

  // Imagens: capa + 1 ilustração a cada ~4 lotes, inseridas após o heading do lote.
  let coverImage: string | null = null;
  if (!skipImages) {
    console.log("  gerando imagem de capa...");
    coverImage = await generateAndSaveImage(
      ROOT,
      site.contentFolder,
      outline.slug,
      "cover",
      `${outline.coverImagePrompt}. Photorealistic, editorial blog cover, 16:9, no text.`,
    );
    if (coverImage) {
      body = `![${outline.coverImageAlt}](${coverImage})\n\n${body}`;
    }
  }

  const report = runQualityGate(body, outline.sections.length);
  console.log(
    `  quality gate: ${report.words} palavras, ${report.headings} H2, FAQ=${report.hasFaq}, links internos=${report.internalLinks}`,
  );
  if (!report.ok) {
    if (report.words < 2500) {
      throw new Error(`Artigo reprovado no quality gate: ${report.problems.join("; ")}`);
    }
    console.warn(`  ⚠ avisos: ${report.problems.join("; ")}`);
  }

  const mdx = buildMdx(outline, intro, body, coverImage, pubDate);
  const outDir = path.join(ROOT, "src", "content", "blog", site.contentFolder);
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${outline.slug}.mdx`);
  if (fs.existsSync(outFile)) {
    throw new Error(`Já existe um post com o slug "${outline.slug}" — pauta duplicada?`);
  }
  fs.writeFileSync(outFile, mdx);
  console.log(`  ✔ salvo em src/content/blog/${site.contentFolder}/${outline.slug}.mdx (rascunho noindex)`);
  return outline.slug;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  // Carrega .env manualmente (script roda fora do Astro/Vite).
  const envFile = path.join(ROOT, ".env");
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
    }
  }

  const args = parseArgs();
  const site = findSite(args.site);

  let queue: Topic[];
  if (args.topic) {
    queue = [{ keyword: args.topic, status: "pending" }];
  } else {
    const all = loadTopics(site.id);
    queue = all.filter((t) => t.status !== "done").slice(0, args.count);
    if (queue.length === 0) {
      console.log(
        `Nenhuma pauta pendente em topics/${site.id}.json. Adicione pautas ou use --topic "assunto".`,
      );
      return;
    }
  }

  // Datas já usadas no blog (evita vários posts no mesmo dia nesta leva).
  const usedDates = new Set<string>();
  for (const post of listExistingPosts(site.contentFolder)) {
    const raw = fs.readFileSync(
      path.join(ROOT, "src", "content", "blog", site.contentFolder, `${post.slug}.mdx`),
      "utf8",
    );
    const m = raw.match(/^pubDate:\s*(\d{4}-\d{2}-\d{2})/m);
    if (m) usedDates.add(m[1]);
  }

  for (const topic of queue) {
    const slug = await generateArticle(
      site,
      topic,
      args.sections,
      args.skipImages,
      usedDates,
    );

    if (!args.topic) {
      const all = loadTopics(site.id);
      const t = all.find((x) => x.keyword === topic.keyword && x.status !== "done");
      if (t) {
        t.status = "done";
        t.slug = slug;
        saveTopics(site.id, all);
      }
    }
  }

  console.log(
    "\nPronto. Revise o rascunho no /admin (ou no editor), marque o checklist e mude noindex para false para publicar.",
  );
}

main().catch((err) => {
  console.error(`\n✖ ${err.message}`);
  process.exit(1);
});
