import type { SiteConfig } from "../sites/config";

export interface SiteFavicon {
  href: string;
  type?: string;
  sizes?: string;
  rel: "icon" | "apple-touch-icon";
}

export interface SiteBrandAssets {
  logoSrc: string | null;
  logoAlt: string;
  favicons: SiteFavicon[];
  manifest: string | null;
  themeColor: string | null;
}

const FINOPS_BRAND_BASE = "/brand/finops";

const FINOPS_BRAND: SiteBrandAssets = {
  logoSrc: `${FINOPS_BRAND_BASE}/logo.png`,
  logoAlt: "FinOps Pro — Cloud Financial Optimization",
  favicons: [
    { rel: "icon", href: `${FINOPS_BRAND_BASE}/favicon.ico` },
    {
      rel: "icon",
      href: `${FINOPS_BRAND_BASE}/favicon-32x32.png`,
      type: "image/png",
      sizes: "32x32",
    },
    {
      rel: "icon",
      href: `${FINOPS_BRAND_BASE}/favicon-16x16.png`,
      type: "image/png",
      sizes: "16x16",
    },
    {
      rel: "apple-touch-icon",
      href: `${FINOPS_BRAND_BASE}/apple-touch-icon.png`,
      sizes: "180x180",
    },
  ],
  manifest: `${FINOPS_BRAND_BASE}/site.webmanifest`,
  themeColor: "#020617",
};

const DEFAULT_BRAND: SiteBrandAssets = {
  logoSrc: null,
  logoAlt: "",
  favicons: [{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
  manifest: null,
  themeColor: null,
};

export function getSiteBrandAssets(site: SiteConfig): SiteBrandAssets {
  if (site.id === "finops") {
    return {
      ...FINOPS_BRAND,
      logoAlt: site.logo.alt ?? FINOPS_BRAND.logoAlt,
      logoSrc: site.logo.src ?? FINOPS_BRAND.logoSrc,
    };
  }

  return {
    ...DEFAULT_BRAND,
    logoAlt: site.name,
  };
}

export function hasImageLogo(site: SiteConfig): boolean {
  return Boolean(site.logo.src ?? (site.id === "finops" && FINOPS_BRAND.logoSrc));
}

export function getLogoSrc(site: SiteConfig): string | null {
  if (site.logo.src) return site.logo.src;
  if (site.id === "finops") return FINOPS_BRAND.logoSrc;
  return null;
}
