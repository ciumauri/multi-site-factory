import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import vercel from '@astrojs/vercel';

export default defineConfig({
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwind()],
  },
  output: 'server',
  adapter: vercel({
    maxDuration: 60,
  }),
  // URLs canônicas e sitemap são por domínio em src/lib/seo.ts (multi-site)
  site: 'https://universoprive.com.br',
});
