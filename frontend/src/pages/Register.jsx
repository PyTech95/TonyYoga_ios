import { isIOSApp } from "@/lib/iosPlatform";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/lib/auth";
import { api, tokenStore } from "@/lib/api";
import AuthHero from "@/components/AuthHero";
import { safeNext } from "@/lib/authRouting";

export default function Register() {
  const nav = useNavigate();
  const { refresh } = useAuth();
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const refCode = params.get("ref") || "";
  const next = safeNext(params.get("next"));
  // Arriving from the free-class offer (the page passes the details along) or from its email link.
  const { state: from } = useLocation();
  const welcome = !!from?.welcome || params.get("welcome") === "1";
  const [name, setName] = useState(from?.name || "");
  const [email, setEmail] = useState(from?.email || params.get("email") || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (refCode) toast(t("register.invited_toast"));
  }, [refCode, t]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (isIOSApp() && !accepted) { toast.error("Please confirm your age and accept the terms."); return; }
    if (password.length < 8) { toast.error("Password must be at least 8 characters."); return; }
    setBusy(true);
    try {
      const { data } = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
        referral_code: refCode || undefined,
      });
      tokenStore.set(data.token);
      await refresh();
      toast.success(t("register.welcome"));
      nav(next || "/home");
    } catch (err) {
      toast.error(err?.response?.data?.detail || t("register.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="register-page">
      <AuthHero eyebrow={refCode ? t("register.eyebrow_invited") : t("register.eyebrow")} title={t("register.title")} testId="register-header" />
      <form onSubmit={submit} className="mx-auto max-w-md px-6 mt-6 space-y-4" style={{ paddingBottom: "calc(var(--sab) + 2.5rem)" }}>
        {welcome && (
          <p data-testid="register-free-class-note" className="rounded-2xl bg-[#FBF1EE] border border-[#F0D9D2] px-4 py-3 text-[13px] text-[#7A3D2E] leading-relaxed">
            {t("register.free_class_note", "Your free class is waiting. Choose a password to finish your account, then book any live class.")}
          </p>
        )}
        <label className="block">
          <span className="eyebrow">{t("register.name")}</span>
          <input
            data-testid="register-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-2 w-full rounded-2xl border border-[#E5E6DF] bg-white px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#B25A45] focus:border-transparent"
          />
        </label>
        <label className="block">
          <span className="eyebrow">{t("register.email")}</span>
          <input
            type="email"
            data-testid="register-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="mt-2 w-full rounded-2xl border border-[#E5E6DF] bg-white px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#B25A45] focus:border-transparent"
          />
        </label>
        <label className="block">
          <span className="eyebrow">{t("register.password")}</span>
          <input
            type="password"
            data-testid="register-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            className="mt-2 w-full rounded-2xl border border-[#E5E6DF] bg-white px-4 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#B25A45] focus:border-transparent"
          />
        </label>

        {isIOSApp() && <label className="flex gap-3 text-sm text-[#545E56]"><input type="checkbox" required checked={accepted} onChange={e => setAccepted(e.target.checked)} /><span>I am at least 16 and agree to the <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.</span></label>}

        <button
          type="submit"
          disabled={busy}
          data-testid="register-submit"
          className="pill pill-primary w-full mt-2"
        >
          {busy ? t("register.submitting") : t("register.submit")}
        </button>

        <p className="text-center text-[13px] text-[#6B7269]">
          {t("register.have_account")}{" "}
          <Link to={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} data-testid="register-link-login" className="underline text-[#1C221F]">{t("register.sign_in")}</Link>
        </p>
      </form>
    </div>
  );
}
