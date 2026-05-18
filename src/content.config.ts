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
    /** true = meta robots noindex (rascunhos) */
    noindex: z.boolean().default(false),
  }),
});

export const collections = { blog };
