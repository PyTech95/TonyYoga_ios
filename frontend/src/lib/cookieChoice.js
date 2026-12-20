// Google Analytics consent (website only). public/index.html loads the Google tag on tonyoga.com
// with Consent Mode v2 set to "denied"; the visitor's choice in the cookie bar (or on the privacy
// page) turns analytics cookies on or off. Never active inside the iPhone / Android app.
export const COOKIE_CHOICE_KEY = "ty_cookie_choice";
export const COOKIE_SETTINGS_EVENT = "ty-cookie-settings";
export const COOKIE_CHOICE_EVENT = "ty-cookie-choice";

export const analyticsActive = () => typeof window !== "undefined" && !!window.__tyAnalytics && typeof window.gtag === "function";

export function gpcOn() {
  try { return typeof navigator !== "undefined" && navigator.globalPrivacyControl === true; } catch { return false; }
}

export function readCookieChoice() {
  try { return localStorage.getItem(COOKIE_CHOICE_KEY); } catch { return null; }
}

// Google Analytics' own cookies (_ga, _ga_<id>) are removed when a visitor declines after accepting.
function dropAnalyticsCookies() {
  try {
    const host = window.location.hostname;
    const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
    for (const part of document.cookie.split(";")) {
      const name = part.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(name)) continue;
      for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
    }
  } catch { /* ignore */ }
}

export function saveCookieChoice(choice) {
  try { localStorage.setItem(COOKIE_CHOICE_KEY, choice); } catch { /* private mode */ }
  const granted = choice === "accepted" && !gpcOn();
  if (analyticsActive()) window.gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
  if (!granted) dropAnalyticsCookies();
  window.dispatchEvent(new Event(COOKIE_CHOICE_EVENT));
}

export const openCookieSettings = () => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
