import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { analyticsActive, gpcOn, readCookieChoice, saveCookieChoice, COOKIE_SETTINGS_EVENT } from "@/lib/cookieChoice";

/** Small cookie bar for Google Analytics (website only). Shown until the visitor chooses;
 *  "Cookie settings" in the footer opens it again. Nothing is shown inside the apps, when the
 *  Google tag is not on the page, or when the browser sends Global Privacy Control. */
export default function CookieConsent() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(() => analyticsActive() && !gpcOn() && !readCookieChoice());
  useEffect(() => {
    const reopen = () => { if (analyticsActive()) setOpen(true); };
    window.addEventListener(COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, reopen);
  }, []);
  if (!open) return null;
  const choose = (choice) => { saveCookieChoice(choice); setOpen(false); };
  return (
    <div role="region" aria-label={t("cookie.title", "Cookies")} data-testid="cookie-bar"
      className="fixed inset-x-0 bottom-0 z-[95] px-3 pt-2 pointer-events-none" style={{ paddingBottom: "calc(var(--sab, 0px) + 12px)" }}>
      <div className="pointer-events-auto mx-auto max-w-3xl rounded-2xl bg-[#1C221F] text-white shadow-2xl ring-1 ring-black/10 p-3.5 sm:p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5">
        <p className="flex-1 text-[12.5px] sm:text-sm leading-snug sm:leading-relaxed text-white/85">
          {t("cookie.text", "We use Google Analytics cookies to learn which pages help our visitors. They are only set if you accept.")}{" "}
          <Link to="/privacy" className="underline underline-offset-2 text-white hover:text-[#E0A38F]">{t("cookie.privacy", "Privacy policy")}</Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <button type="button" data-testid="cookie-decline" onClick={() => choose("declined")}
            className="flex-1 sm:flex-none rounded-full border border-white/35 px-5 py-2 sm:py-2.5 text-[13px] font-semibold text-white hover:bg-white/10 transition">
            {t("cookie.decline", "Decline")}
          </button>
          <button type="button" data-testid="cookie-accept" onClick={() => choose("accepted")}
            className="flex-1 sm:flex-none rounded-full bg-[#B25A45] px-5 py-2 sm:py-2.5 text-[13px] font-semibold text-white hover:bg-[#9E4E3B] transition">
            {t("cookie.accept", "Accept")}
          </button>
        </div>
      </div>
    </div>
  );
}
