import { defineMiddleware } from "astro:middleware";
import { getSiteByDomain } from "./sites/config";
import type { SiteConfig } from "./sites/config";
import { isRouteAllowedForSite } from "./lib/seo";

/** Host inválido (ex.: placeholder `{host}` no Vercel) não deve sobrescrever o Host real. */
function resolveRequestHostname(
  forwardedHost: string,
  requestHostname: string,
): string {
  const candidates = [
    forwardedHost.split(",")[0]?.trim() ?? "",
    requestHostname.trim(),
  ];

  for (const raw of candidates) {
    const host = raw.split(":")[0]?.toLowerCase() ?? "";
    if (!host || host.includes("{") || host.includes("}")) continue;
    if (host.includes(".")) return host;
  }

  return requestHostname.toLowerCase();
}

export const onRequest = defineMiddleware(async (context, next) => {
  // Para Vercel, usar x-forwarded-host primeiro
  const hostHeader =
    context.request.headers.get("x-forwarded-host") ||
    context.request.headers.get("host") ||
    "";

  const url = new URL(context.request.url);
  const hostname = resolveRequestHostname(hostHeader, url.hostname);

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
