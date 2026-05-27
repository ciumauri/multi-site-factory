import type { APIRoute } from "astro";
import { buildAdsTxt } from "../lib/seo";

export const GET: APIRoute = ({ locals }) => {
  const siteConfig = locals.siteConfig;
  if (!siteConfig) {
    return new Response("Not found", { status: 404 });
  }

  const body = buildAdsTxt(siteConfig);
  if (!body) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
