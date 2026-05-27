import { getCollection } from "astro:content";
import type { SiteConfig } from "../sites/config";
import { buildPersonJsonLd, type ResolvedAuthor } from "./author";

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

const LEGAL_STATIC_ROUTES: {
  path: string;
  priority: number;
  changefreq?: SitemapUrl["changefreq"];
}[] = [
  { path: "/privacidade", priority: 0.4, changefreq: "yearly" },
  { path: "/termos", priority: 0.4, changefreq: "yearly" },
  { path: "/cookies", priority: 0.4, changefreq: "yearly" },
  { path: "/quem-somos", priority: 0.5, changefreq: "yearly" },
  { path: "/politica-comentarios", priority: 0.3, changefreq: "yearly" },
  { path: "/contato", priority: 0.6, changefreq: "yearly" },
  { path: "/autor", priority: 0.5, changefreq: "yearly" },
];

const STATIC_ROUTES: Record<
  string,
  { path: string; priority: number; changefreq?: SitemapUrl["changefreq"] }[]
> = {
  finops: [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/blog", priority: 0.9, changefreq: "weekly" },
    { path: "/calculadora", priority: 0.8, changefreq: "monthly" },
    { path: "/comparar", priority: 0.8, changefreq: "weekly" },
    ...LEGAL_STATIC_ROUTES,
  ],
  prive: [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/blog", priority: 0.9, changefreq: "weekly" },
    ...LEGAL_STATIC_ROUTES,
  ],
  techcorp: [
    { path: "/", priority: 1.0, changefreq: "weekly" },
    { path: "/blog", priority: 0.9, changefreq: "weekly" },
    ...LEGAL_STATIC_ROUTES,
  ],
};

const GOOGLE_VERIFICATION_ENV: Record<string, string> = {
  finops: "PUBLIC_GOOGLE_SITE_VERIFICATION_FINOPS",
  techcorp: "PUBLIC_GOOGLE_SITE_VERIFICATION_TECHCORP",
};

/** Rotas exclusivas do FinOps Pro — outros sites retornam 404 */
const FINOPS_ONLY_PREFIXES = ["/calculadora", "/comparar"];

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export type JsonLd = Record<string, unknown>;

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

export function isFinopsOnlyRoute(pathname: string): boolean {
  return FINOPS_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isRouteAllowedForSite(
  site: SiteConfig,
  pathname: string,
): boolean {
  if (site.id === "finops") return true;
  return !isFinopsOnlyRoute(pathname);
}

export function getDefaultOgImage(site: SiteConfig): string {
  return site.seo?.defaultOgImage ?? "/favicon.svg";
}

export function buildWebsiteJsonLd(
  site: SiteConfig,
  description: string,
): JsonLd {
  const origin = getSiteOrigin(site);
  return {
    "@type": "WebSite",
    name: site.name,
    url: origin,
    description,
    inLanguage: "pt-BR",
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: origin,
    },
  };
}

export function buildArticleJsonLd(
  site: SiteConfig,
  article: {
    title: string;
    description: string;
    path: string;
    pubDate: Date;
    updatedDate?: Date;
    image?: string;
    author: ResolvedAuthor;
  },
): JsonLd {
  const origin = getSiteOrigin(site);
  const pageUrl = absoluteUrl(origin, article.path);
  const imagePath = article.image ?? getDefaultOgImage(site);

  return {
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    url: pageUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    datePublished: article.pubDate.toISOString(),
    dateModified: (article.updatedDate ?? article.pubDate).toISOString(),
    image: resolveOgImageUrl(origin, imagePath),
    author: buildPersonJsonLd(site, article.author),
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: origin,
    },
    inLanguage: "pt-BR",
  };
}

export function buildBreadcrumbJsonLd(
  site: SiteConfig,
  items: BreadcrumbItem[],
): JsonLd {
  const origin = getSiteOrigin(site);
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(origin, item.path),
    })),
  };
}

export function buildJsonLdGraph(...nodes: JsonLd[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": nodes,
  });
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

export function getAdsenseClientId(site: SiteConfig): string | undefined {
  const id = site.seo?.adsenseClientId?.trim();
  return id || undefined;
}

/** ID no formato ads.txt (pub-XXXXXXXX), a partir de ca-pub-XXXXXXXX. */
export function getAdsensePubId(site: SiteConfig): string | undefined {
  const clientId = getAdsenseClientId(site);
  if (!clientId) return undefined;
  if (/^pub-/i.test(clientId)) return clientId;
  if (/^ca-pub-/i.test(clientId)) return clientId.replace(/^ca-/i, "");
  return `pub-${clientId}`;
}

export function buildAdsTxt(site: SiteConfig): string | null {
  const pubId = getAdsensePubId(site);
  if (!pubId) return null;
  return `google.com, ${pubId}, DIRECT, f08c47fec0942fa0`;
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
  const sitePosts = posts.filter(
    (post) =>
      post.id.includes(`blog/${site.contentFolder}/`) && !post.data.noindex,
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
    "Disallow: /admin/",
    "",
    "User-agent: Mediapartners-Google",
    "Allow: /",
    "",
    "User-agent: Google-Display-Ads-Bot",
    "Allow: /",
    "",
    `Sitemap: ${absoluteUrl(origin, "/sitemap.xml")}`,
  ].join("\n");
}

export function buildRssXml(
  site: SiteConfig,
  items: {
    title: string;
    description: string;
    slug: string;
    pubDate: Date;
  }[],
): string {
  const origin = getSiteOrigin(site);
  const channelLink = absoluteUrl(origin, "/blog");
  const lastBuild = items[0]?.pubDate ?? new Date();

  const entries = items
    .map((item) => {
      const link = absoluteUrl(origin, `/blog/${item.slug}`);
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${item.pubDate.toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${site.name} — Blog`)}</title>
    <link>${escapeXml(channelLink)}</link>
    <description>${escapeXml(`Artigos de ${site.name}`)}</description>
    <language>pt-BR</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(absoluteUrl(origin, "/rss.xml"))}" rel="self" type="application/rss+xml"/>
${entries}
  </channel>
</rss>`;
}
