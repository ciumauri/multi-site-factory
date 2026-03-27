import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "blog/**/*.mdx", base: "./src/content" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    cloudProvider: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
