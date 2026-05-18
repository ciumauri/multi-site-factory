import { defineMiddleware } from "astro:middleware";
import { getSiteByDomain } from "./sites/config";
import type { SiteConfig } from "./sites/config";
import { isRouteAllowedForSite } from "./lib/seo";

export const onRequest = defineMiddleware(async (context, next) => {
  // Para Vercel, usar x-forwarded-host primeiro
  const hostHeader =
    context.request.headers.get("x-forwarded-host") ||
    context.request.headers.get("host") ||
    "";

  const url = new URL(context.request.url);
  // x-forwarded-host pode ter vários hosts separados por vírgula; usar o primeiro
  const firstHost = hostHeader.split(",")[0]?.trim() || "";
  const hostname =
    firstHost.split(":")[0]?.toLowerCase() || url.hostname.toLowerCase();

  // Para desenvolvimento local, usa FinOps Pro (ou defina PUBLIC_DEV_SITE_DOMAIN)
  const devSite =
    import.meta.env.PUBLIC_DEV_SITE_DOMAIN || "finopspro.com.br";
  const siteConfig: SiteConfig | null =
    hostname === "localhost" || hostname === "127.0.0.1"
      ? getSiteByDomain(devSite)
      : getSiteByDomain(hostname);

  const resolvedSite =
    siteConfig ?? getSiteByDomain("finopspro.com.br");

  if (resolvedSite) {
    context.locals.siteConfig = resolvedSite;

    if (!isRouteAllowedForSite(resolvedSite, url.pathname)) {
      return context.redirect("/404");
    }
  }

  return next();
});
