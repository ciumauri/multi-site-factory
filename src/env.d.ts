/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  readonly PUBLIC_DEV_SITE_DOMAIN?: string;
  /** Opcional — apenas se a propriedade for verificada por Tag HTML no Search Console */
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION_FINOPS?: string;
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION_TECHCORP?: string;
  /** Decap CMS — OAuth GitHub (Vercel) */
  readonly CMS_OAUTH_BASE_URL?: string;
  readonly GITHUB_OAUTH_CLIENT_ID?: string;
  readonly GITHUB_OAUTH_CLIENT_SECRET?: string;
  readonly CMS_GITHUB_OAUTH_CLIENT_ID?: string;
  readonly CMS_GITHUB_OAUTH_CLIENT_SECRET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace App {
  interface Locals {
    siteConfig: import("./sites/config").SiteConfig;
  }
}
