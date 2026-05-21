import {
  COOKIE_CONSENT_ALL,
  COOKIE_CONSENT_ESSENTIAL_ONLY,
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_VERSION,
  type CookieConsentState,
} from "../lib/cookie-consent";

declare global {
  interface Window {
    msfOpenCookieSettings?: () => void;
    dataLayer?: object[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface ConsentRootConfig {
  gtmId: string;
  ga4Id: string;
  siteId: string;
}

function parseConfig(root: HTMLElement): ConsentRootConfig {
  return {
    gtmId: root.dataset.gtmId ?? "",
    ga4Id: root.dataset.ga4Id ?? "",
    siteId: root.dataset.siteId ?? "",
  };
}

function readConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsentState;
    if (parsed.v !== COOKIE_CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeConsent(
  analytics: boolean,
  marketing: boolean,
): CookieConsentState {
  const state: CookieConsentState = {
    v: COOKIE_CONSENT_VERSION,
    necessary: true,
    analytics,
    marketing,
    ts: new Date().toISOString(),
  };
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(state));
  return state;
}

function ensureGtagStub(): void {
  window.dataLayer = window.dataLayer ?? [];
  window.gtag =
    window.gtag ??
    function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
}

function setGoogleConsent(analytics: boolean, marketing: boolean): void {
  ensureGtagStub();
  window.gtag!("consent", "update", {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: marketing ? "granted" : "denied",
    ad_user_data: marketing ? "granted" : "denied",
    ad_personalization: marketing ? "granted" : "denied",
  });
}

function setDefaultGoogleConsent(): void {
  ensureGtagStub();
  window.gtag!("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500,
  });
}

let gtmLoaded = false;
let ga4Loaded = false;

function loadGtm(gtmId: string): void {
  if (gtmLoaded || !gtmId) return;
  gtmLoaded = true;

  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({
    "gtm.start": Date.now(),
    event: "gtm.js",
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
  document.head.appendChild(script);
}

function loadGa4(ga4Id: string): void {
  if (ga4Loaded || !ga4Id || gtmLoaded) return;
  ga4Loaded = true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
  document.head.appendChild(script);

  ensureGtagStub();
  window.gtag!("js", new Date());
  window.gtag!("config", ga4Id, { anonymize_ip: true });
}

function applyTracking(state: CookieConsentState, config: ConsentRootConfig): void {
  setGoogleConsent(state.analytics, state.marketing);

  const allowAnalytics = state.analytics;
  const allowMarketing = state.marketing;

  if (!allowAnalytics && !allowMarketing) return;

  if (config.gtmId && (allowAnalytics || allowMarketing)) {
    loadGtm(config.gtmId);
    return;
  }

  if (config.ga4Id && allowAnalytics) {
    loadGa4(config.ga4Id);
  }
}

function getElements(root: HTMLElement) {
  return {
    banner: root.querySelector<HTMLElement>("[data-cookie-banner]"),
    intro: root.querySelector<HTMLElement>("[data-cookie-intro]"),
    panel: root.querySelector<HTMLElement>("[data-cookie-panel]"),
    mainActions: root.querySelector<HTMLElement>("[data-cookie-main-actions]"),
    btnAccept: root.querySelector<HTMLButtonElement>("[data-cookie-accept]"),
    btnReject: root.querySelector<HTMLButtonElement>("[data-cookie-reject]"),
    btnCustomize: root.querySelector<HTMLButtonElement>(
      "[data-cookie-customize]",
    ),
    btnSave: root.querySelector<HTMLButtonElement>("[data-cookie-save]"),
    btnClosePanel: root.querySelector<HTMLButtonElement>(
      "[data-cookie-close-panel]",
    ),
    chkAnalytics: root.querySelector<HTMLInputElement>(
      "[data-cookie-analytics]",
    ),
    chkMarketing: root.querySelector<HTMLInputElement>(
      "[data-cookie-marketing]",
    ),
  };
}

/** LGPD: opcionais desmarcados por padrão na primeira escolha. */
function setOptionalCheckboxes(
  el: ReturnType<typeof getElements>,
  useSavedPreferences: boolean,
): void {
  const saved = useSavedPreferences ? readConsent() : null;
  if (el.chkAnalytics) {
    el.chkAnalytics.checked = saved?.analytics ?? false;
  }
  if (el.chkMarketing) {
    el.chkMarketing.checked = saved?.marketing ?? false;
  }
}

function showMainView(el: ReturnType<typeof getElements>): void {
  el.panel?.classList.add("hidden");
  el.mainActions?.classList.remove("hidden");
  el.intro?.classList.remove("hidden");
  el.banner?.classList.remove("cookie-consent-banner--panel-open");
}

function showPanelView(
  el: ReturnType<typeof getElements>,
  useSavedPreferences: boolean,
): void {
  setOptionalCheckboxes(el, useSavedPreferences);
  el.panel?.classList.remove("hidden");
  el.mainActions?.classList.add("hidden");
  el.intro?.classList.add("hidden");
  el.banner?.classList.add("cookie-consent-banner--panel-open");
  el.banner?.classList.remove("hidden");
  el.banner?.setAttribute("aria-hidden", "false");
}

function showBanner(el: ReturnType<typeof getElements>): void {
  showMainView(el);
  el.banner?.classList.remove("hidden");
  el.banner?.setAttribute("aria-hidden", "false");
}

function hideBanner(el: ReturnType<typeof getElements>): void {
  showMainView(el);
  el.banner?.classList.add("hidden");
  el.banner?.setAttribute("aria-hidden", "true");
}

function initCookieConsent(): void {
  const root = document.getElementById("cookie-consent-root");
  if (!root) return;

  const config = parseConfig(root);
  const el = getElements(root);

  setDefaultGoogleConsent();

  const saved = readConsent();
  if (saved) {
    applyTracking(saved, config);
    hideBanner(el);
  } else {
    showBanner(el);
  }

  const persist = (analytics: boolean, marketing: boolean) => {
    const state = writeConsent(analytics, marketing);
    applyTracking(state, config);
    hideBanner(el);
  };

  el.btnAccept?.addEventListener("click", () => {
    persist(COOKIE_CONSENT_ALL.analytics, COOKIE_CONSENT_ALL.marketing);
  });

  el.btnReject?.addEventListener("click", () => {
    persist(
      COOKIE_CONSENT_ESSENTIAL_ONLY.analytics,
      COOKIE_CONSENT_ESSENTIAL_ONLY.marketing,
    );
  });

  el.btnCustomize?.addEventListener("click", () => {
    showPanelView(el, false);
  });

  el.btnClosePanel?.addEventListener("click", () => {
    showMainView(el);
  });

  el.btnSave?.addEventListener("click", () => {
    persist(
      el.chkAnalytics?.checked ?? false,
      el.chkMarketing?.checked ?? false,
    );
  });

  window.msfOpenCookieSettings = () => {
    el.banner?.classList.remove("hidden");
    el.banner?.setAttribute("aria-hidden", "false");
    showPanelView(el, true);
    root.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  document.querySelectorAll("[data-cookie-settings]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      window.msfOpenCookieSettings?.();
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCookieConsent);
} else {
  initCookieConsent();
}
