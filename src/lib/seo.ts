import { getCollection } from "astro:content";
import type { SiteConfig } from "../sites/config";

export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
}

const STATIC_ROUTES: Record<
  string,
  { path: string; priority: number; changefreq?: SitemapUrl["changefreq"] }[]
> = {
  finops: [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/blog", priority: 0.9, changefreq: "weekly" },
    { path: "/calculadora", priority: 0.8, changefreq: "monthly" },
    { path: "/comparar", priority: 0.8, changefreq: "weekly" },
    { path: "/privacidade", priority: 0.3, changefreq: "yearly" },
    { path: "/termos", priority: 0.3, changefreq: "yearly" },
  ],
  prive: [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/blog", priority: 0.9, changefreq: "weekly" },
    { path: "/privacidade", priority: 0.3, changefreq: "yearly" },
    { path: "/termos", priority: 0.3, changefreq: "yearly" },
  ],
  techcorp: [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/blog", priority: 0.9, changefreq: "weekly" },
    { path: "/calculadora", priority: 0.7, changefreq: "monthly" },
    { path: "/privacidade", priority: 0.3, changefreq: "yearly" },
    { path: "/termos", priority: 0.3, changefreq: "yearly" },
  ],
};

const GOOGLE_VERIFICATION_ENV: Record<string, string> = {
  finops: "PUBLIC_GOOGLE_SITE_VERIFICATION_FINOPS",
  techcorp: "PUBLIC_GOOGLE_SITE_VERIFICATION_TECHCORP",
};

export function getSiteOrigin(site: SiteConfig): string {
  return `https://${site.domain}`;
}

export function absoluteUrl(origin: string, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${origin.replace(/\/$/, "")}${normalized}`;
}

export function resolveOgImageUrl(origin: string, image: string): string {
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  return absoluteUrl(origin, image);
}

export function getGoogleSiteVerification(
  site: SiteConfig,
): string | undefined {
  const fromConfig = site.seo?.googleSiteVerification?.trim();
  if (fromConfig) return fromConfig;

  const envKey = GOOGLE_VERIFICATION_ENV[site.id];
  if (!envKey) return undefined;

  const value = import.meta.env[envKey as keyof ImportMetaEnv];
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  return undefined;
}

export async function collectSitemapUrls(
  site: SiteConfig,
): Promise<SitemapUrl[]> {
  const origin = getSiteOrigin(site);
  const urls: SitemapUrl[] = [];

  const staticRoutes = STATIC_ROUTES[site.id] ?? STATIC_ROUTES.prive;
  for (const route of staticRoutes) {
    urls.push({
      loc: absoluteUrl(origin, route.path),
      changefreq: route.changefreq,
      priority: route.priority,
    });
  }

  const posts = await getCollection("blog");
  const sitePosts = posts.filter((post) =>
    post.id.includes(`blog/${site.contentFolder}/`),
  );

  for (const post of sitePosts) {
    const slug = post.id.split("/").pop();
    if (!slug) continue;

    urls.push({
      loc: absoluteUrl(origin, `/blog/${slug}`),
      lastmod: post.data.pubDate.toISOString().split("T")[0],
      changefreq: "monthly",
      priority: 0.7,
    });
  }

  if (site.id === "finops") {
    const pricesData = await import("../data/aws-prices.json");
    const instanceTypes = [
      ...new Set(
        pricesData.default.instances.map(
          (instance: { instanceType: string }) => instance.instanceType,
        ),
      ),
    ];

    for (const instanceType of instanceTypes) {
      const param = instanceType.replace(".", "_");
      urls.push({
        loc: absoluteUrl(origin, `/comparar/${param}`),
        changefreq: "monthly",
        priority: 0.6,
      });
    }
  }

  return urls;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(urls: SitemapUrl[]): string {
  const entries = urls
    .map((entry) => {
      let block = `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n`;
      if (entry.lastmod) {
        block += `    <lastmod>${entry.lastmod}</lastmod>\n`;
      }
      if (entry.changefreq) {
        block += `    <changefreq>${entry.changefreq}</changefreq>\n`;
      }
      if (entry.priority != null) {
        block += `    <priority>${entry.priority.toFixed(1)}</priority>\n`;
      }
      block += "  </url>";
      return block;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

export function buildRobotsTxt(origin: string): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "",
    `Sitemap: ${absoluteUrl(origin, "/sitemap.xml")}`,
  ].join("\n");
}
