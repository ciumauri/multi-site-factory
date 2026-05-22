/** Itens do checklist editorial (CMS + revisão antes de publicar). */
export const POST_QUALITY_CHECKLIST = [
  {
    key: "clearTitle",
    label: "Título com promessa clara (número, %, ferramenta ou resultado)",
  },
  {
    key: "seoDescription",
    label: "Descrição SEO 150–160 caracteres (gancho para Google e LinkedIn)",
  },
  {
    key: "proseIntro",
    label: "Primeiro parágrafo em prosa (sem import/código MDX)",
  },
  {
    key: "singleCta",
    label: "Um CTA claro (calculadora, material ou contato)",
  },
  {
    key: "minLength",
    label: "Conteúdo útil (~1500+ palavras ou pilar bem estruturado)",
  },
  {
    key: "ogImageIfPillar",
    label: "Imagem OG se for post pilar / tráfego pago",
  },
  {
    key: "tagsSet",
    label: "2–3 tags corretas do site",
  },
  {
    key: "linkedInPlanned",
    label: "Publicação no LinkedIn planejada",
  },
] as const;

export type PostQualityChecklistKey =
  (typeof POST_QUALITY_CHECKLIST)[number]["key"];

export interface PostQualityChecklist {
  clearTitle?: boolean;
  seoDescription?: boolean;
  proseIntro?: boolean;
  singleCta?: boolean;
  minLength?: boolean;
  ogImageIfPillar?: boolean;
  tagsSet?: boolean;
  linkedInPlanned?: boolean;
}

export function isQualityChecklistComplete(
  checklist: PostQualityChecklist | undefined,
): boolean {
  if (!checklist) return false;
  return POST_QUALITY_CHECKLIST.every(
    (item) => checklist[item.key] === true,
  );
}
