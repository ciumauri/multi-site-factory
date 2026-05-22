const LINKEDIN_POST_MAX_LENGTH = 2800;

export interface LinkedInShareInput {
  title: string;
  description: string;
  url: string;
  /** Primeiro parágrafo do MDX (sem frontmatter) */
  excerpt?: string;
  /** Texto customizado no frontmatter / CMS */
  customText?: string;
  siteName?: string;
}

function truncateToWord(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const cut = text.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = lastSpace > 180 ? cut.slice(0, lastSpace) : cut;
  return `${trimmed}…`;
}

/** Trecho inválido para LinkedIn (código MDX/Astro, imports, componentes). */
export function isUsableExcerpt(text: string | undefined): boolean {
  if (!text?.trim()) return false;
  const t = text.trim();
  if (t.length < 40) return false;

  const invalidPatterns = [
    /\bimport\s+[\w{]+\s+from\b/i,
    /\.astro["']/i,
    /<\w+[\s/>]/,
    /```/,
    /components\//i,
    /^aws\s+\w+/i,
    /--query\s/i,
  ];

  return !invalidPatterns.some((pattern) => pattern.test(t));
}

/**
 * Extrai o primeiro parágrafo legível do MDX (ignora imports, componentes e blocos de código).
 */
export function extractPostExcerpt(rawBody: string, maxChars = 420): string {
  const withoutCodeBlocks = rawBody.replace(/```[\s\S]*?```/g, "\n");
  const lines = withoutCodeBlocks.split("\n");
  const proseParts: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (/^import\s+[\w{*]+\s+from\s+['"]/i.test(trimmed)) continue;
    if (/^export\s+/.test(trimmed)) continue;
    if (/^<\w[\w\s="/.'-]*\/?>$/.test(trimmed)) continue;
    if (/^#{1,6}\s+/.test(trimmed) && trimmed.length < 120) continue;
    if (/^\|.+\|/.test(trimmed)) continue;
    if (/^>\s/.test(trimmed)) continue;

    let text = trimmed
      .replace(/^#{1,6}\s+/, "")
      .replace(/!\[[^\]]*]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!text || text.length < 50) continue;
    if (!isUsableExcerpt(text)) continue;
    if (/^\d+\.\s/.test(trimmed)) break;
    if (/script\s+(rápido|para\s+auditar|bash)/i.test(text)) break;

    proseParts.push(text);

    // Primeiro parágrafo: para na primeira frase completa (evita listas e código)
    if (/[.!?]\s*$/.test(text)) break;
    if (proseParts.length >= 2) break;
    if (proseParts.join(" ").length >= maxChars) break;
  }

  const joined = proseParts.join(" ").replace(/\s+/g, " ").trim();
  if (!joined || !isUsableExcerpt(joined)) return "";

  return truncateToWord(joined, maxChars);
}

function truncatePostText(text: string): string {
  if (text.length <= LINKEDIN_POST_MAX_LENGTH) return text;
  return `${text.slice(0, LINKEDIN_POST_MAX_LENGTH - 1)}…`;
}

function resolveHook(input: LinkedInShareInput): string {
  const excerpt = input.excerpt?.trim();
  if (excerpt && isUsableExcerpt(excerpt)) {
    return excerpt.replace(/\s+/g, " ");
  }
  return input.description.trim().replace(/\s+/g, " ");
}

/**
 * Monta o rascunho da publicação: título, gancho (excerpt ou description) e link.
 */
export function buildLinkedInPostText(input: LinkedInShareInput): string {
  const custom = input.customText?.trim();
  if (custom) {
    return truncatePostText(
      custom.includes(input.url)
        ? custom
        : `${custom}\n\n👉 Leia o artigo completo: ${input.url}`,
    );
  }

  const hook = resolveHook(input);

  const lines = [
    input.title,
    "",
    hook,
    "",
    `👉 Leia o artigo completo: ${input.url}`,
  ];

  if (input.siteName) {
    lines.push("", `— ${input.siteName}`);
  }

  return truncatePostText(lines.join("\n"));
}

/**
 * Abre o composer do LinkedIn com o texto pré-preenchido (título + resumo + link).
 * O preview do link costuma aparecer automaticamente quando a URL está no texto.
 */
export function buildLinkedInComposerUrl(postText: string): string {
  const params = new URLSearchParams({
    shareActive: "true",
    text: postText,
  });
  return `https://www.linkedin.com/feed/?${params.toString()}`;
}

/** Fallback: compartilhamento só por URL (preview OG). */
export function buildLinkedInLinkShareUrl(pageUrl: string): string {
  const params = new URLSearchParams({ url: pageUrl });
  return `https://www.linkedin.com/sharing/share-offsite/?${params.toString()}`;
}
