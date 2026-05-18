/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  readonly PUBLIC_DEV_SITE_DOMAIN?: string;
  /** Opcional — apenas se a propriedade for verificada por Tag HTML no Search Console */
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION_FINOPS?: string;
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION_TECHCORP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace App {
  interface Locals {
    siteConfig: import("./sites/config").SiteConfig;
  }
}
