import { defineCollection } from "astro:content";
import { z } from "zod";

const blog = defineCollection({
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    // Custom FinOps Fields
    cloudProvider: z
      .enum(["AWS", "Azure", "GCP", "Multi-Cloud"])
      .default("AWS"),
    savingsPotential: z.string().optional(), // Ex: "20%" ou "$500/mo"
    tags: z.array(z.string()),
  }),
});

export const collections = { blog };
