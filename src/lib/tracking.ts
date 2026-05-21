import type { SiteConfig } from "../sites/config";

const GTM_ENV_BY_SITE: Record<string, string> = {
  finops: "PUBLIC_GTM_ID_FINOPS",
  prive: "PUBLIC_GTM_ID_PRIVE",
  techcorp: "PUBLIC_GTM_ID_TECHCORP",
};

const GA4_ENV_BY_SITE: Record<string, string> = {
  finops: "PUBLIC_GA4_ID_FINOPS",
  prive: "PUBLIC_GA4_ID_PRIVE",
  techcorp: "PUBLIC_GA4_ID_TECHCORP",
};

export interface TrackingConfig {
  gtmId: string | null;
  ga4Id: string | null;
}

function readEnv(key: string): string | null {
  const value = import.meta.env[key];
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  return null;
}

/** IDs de GTM/GA4 por site (variáveis PUBLIC_* no deploy). */
export function getTrackingConfig(site: SiteConfig): TrackingConfig {
  const gtmKey = GTM_ENV_BY_SITE[site.id];
  const ga4Key = GA4_ENV_BY_SITE[site.id];

  const gtmId =
    (gtmKey ? readEnv(gtmKey) : null) ??
    readEnv("PUBLIC_GTM_ID");

  const ga4Id =
    (ga4Key ? readEnv(ga4Key) : null) ??
    readEnv("PUBLIC_GA4_ID");

  return { gtmId, ga4Id };
}

export function hasTrackingConfigured(config: TrackingConfig): boolean {
  return Boolean(config.gtmId || config.ga4Id);
}
