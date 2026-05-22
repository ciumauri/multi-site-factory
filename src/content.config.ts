import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "blog/**/*.mdx", base: "./src/content" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** Caminho em /public, ex: /og/posts/meu-artigo.png */
    image: z.string().optional(),
    cloudProvider: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** Redator deste post (opcional; padrão = autor do site em config.ts) */
    authorName: z.string().optional(),
    authorBio: z.string().optional(),
    /** Texto customizado ao publicar no LinkedIn (opcional) */
    linkedInShareText: z.string().optional(),
    /** Checklist editorial no CMS (opcional; não afeta o build) */
    qualityChecklist: z
      .object({
        clearTitle: z.boolean().optional(),
        seoDescription: z.boolean().optional(),
        proseIntro: z.boolean().optional(),
        singleCta: z.boolean().optional(),
        minLength: z.boolean().optional(),
        ogImageIfPillar: z.boolean().optional(),
        tagsSet: z.boolean().optional(),
        linkedInPlanned: z.boolean().optional(),
      })
      .optional(),
    /** true = meta robots noindex (rascunhos) */
    noindex: z.boolean().default(false),
  }),
});

export const collections = { blog };
