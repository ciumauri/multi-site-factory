import type { APIRoute } from "astro";
import { buildSitemapXml, collectSitemapUrls } from "../lib/seo";

export const GET: APIRoute = async ({ locals }) => {
  const siteConfig = locals.siteConfig;
  if (!siteConfig) {
    return new Response("Not found", { status: 404 });
  }

  const urls = await collectSitemapUrls(siteConfig);
  const body = buildSitemapXml(urls);

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
