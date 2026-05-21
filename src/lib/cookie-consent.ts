/** Versão do schema de consentimento — incrementar para reexibir o banner. */
export const COOKIE_CONSENT_VERSION = 1;

export const COOKIE_CONSENT_STORAGE_KEY = "msf_cookie_consent_v1";

export type CookieConsentCategory = "necessary" | "analytics" | "marketing";

export interface CookieConsentState {
  v: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  ts: string;
}

export const COOKIE_CONSENT_ALL: Pick<
  CookieConsentState,
  "analytics" | "marketing"
> = {
  analytics: true,
  marketing: true,
};

export const COOKIE_CONSENT_ESSENTIAL_ONLY: Pick<
  CookieConsentState,
  "analytics" | "marketing"
> = {
  analytics: false,
  marketing: false,
};
