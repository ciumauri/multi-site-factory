import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { buildRssXml } from "../lib/seo";

export const GET: APIRoute = async ({ locals }) => {
  const siteConfig = locals.siteConfig;
  if (!siteConfig) {
    return new Response("Not found", { status: 404 });
  }

  const posts = await getCollection("blog", ({ id, data }) => {
    return id.includes(`blog/${siteConfig.contentFolder}/`) && !data.noindex;
  });

  const sorted = posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const items = sorted.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    slug: post.id.split("/").pop() ?? "",
    pubDate: post.data.pubDate,
  }));

  const body = buildRssXml(siteConfig, items);

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
