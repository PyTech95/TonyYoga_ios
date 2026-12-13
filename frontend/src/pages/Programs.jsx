import { isIOSApp } from "@/lib/iosPlatform";
import IOSPrice from "@/components/IOSPrice";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Package, EyeOff, Flower2, BookOpen, Compass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import Spinner from "@/components/Spinner";
import PaymentButtons from "@/components/PaymentButtons";
import { AccessTermSummary } from "@/components/AccessTerm";
import { usePageSeo, SITE_URL } from "@/lib/seo";
import { courseJsonLd } from "@/seo/seoData.mjs";

// Video Library groups, in Tony's order: the original Yoga Challenge videos first, then the new
// Core series, then later programs and extras (program.series from the API).
const SERIES = [
  { key: "challenge", title: ["lib.challenge", "Yoga Challenge series"], intro: ["lib.challenge_intro", "Tony's complete guided practices — from the 26-posture foundation to the 84 asanas."] },
  { key: "core", title: ["lib.core", "Core series"], intro: ["lib.core_intro", "Tony's new videos, filmed in 2026 — the practice as he teaches it today."] },
  { key: "pro", title: ["lib.pro", "Pro series"], intro: ["lib.pro_intro", "Programs in three levels."] },
  { key: "extra", title: ["lib.extra", "More programs"], intro: null },
];

export default function Programs() {
  const { t } = useTranslation();
  const [rows, setRows] = useState(null);
  const [bundles, setBundles] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    api.get("/programs").then(({ data }) => setRows(Array.isArray(data) ? data : (data?.programs || data?.data || data?.items || []))).catch(() => setRows([]));
    api.get("/bundles").then(({ data }) => setBundles(data || [])).catch(() => setBundles([]));
  }, []);

  usePageSeo("/programs", {
    ready: !!(rows && rows.length),
    jsonLd: rows && rows.length ? {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: rows.map((p, i) => { const c = courseJsonLd(p, SITE_URL); delete c["@context"]; return { "@type": "ListItem", position: i + 1, item: c }; }),
    } : null,
  });

  return (
    <div data-testid="programs-page">
      <PageHeader eyebrow={t("lib.eyebrow", "On demand")} title={t("lib.title", "Video Library")} testId="programs-header"
        action={user?.role === "admin" ? (
          <Link to="/admin?tab=courses" data-testid="programs-admin-manage" className="pill pill-primary !py-1.5 !px-3 !text-xs"><Pencil className="h-3.5 w-3.5" /> Manage</Link>
        ) : null}
      />

      <div className="mx-auto max-w-2xl px-5 space-y-6">
        {/* Discounted bundles */}
        {bundles.filter((b) => (b.programs || []).length > 0).map((b) => (
          <div key={b.id} data-testid={`bundle-card-${b.id}`} className="rounded-3xl bg-[#1C221F] text-[#FAFAF7] p-6">
            <div className="flex items-center gap-2 text-[#E7B9AC]"><Package className="h-4 w-4" /><span className="eyebrow !text-[11px] !text-[#E7B9AC]">Bundle{!isIOSApp() && ` · save €${Math.round(b.savings || 0)}`}</span></div>
            <div className="serif text-2xl mt-1.5">{b.title}</div>
            <p className="text-sm text-white/70 mt-2 leading-relaxed">{b.description}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="serif text-3xl"><IOSPrice itemType="bundle" itemId={b.id} fallback={<>€{Math.round(b.price)}</>} /></span>
              {!isIOSApp() && <span className="text-sm text-white/50 line-through">€{Math.round(b.individual_total || 0)}</span>}
              <span className="text-xs text-white/70">· {(b.programs || []).length} courses</span>
            </div>
            <div className="mt-4">
              <div className="mb-4 space-y-2">{(b.programs || []).map((p) => <div key={p.id} data-testid={`bundle-term-${b.id}-${p.id}`}><p className="text-xs font-semibold">{p.title}</p><AccessTermSummary term={p.access_term} prefix={`bundle-${b.id}-${p.id}`} /></div>)}</div>
              {b.viewer?.owns_all ? (
                <div data-testid={`bundle-owned-${b.id}`} className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/80">You own every course in this bundle.</div>
              ) : user ? (
                <PaymentButtons itemType="bundle" itemId={b.id} testIdPrefix={`bundle-buy-${b.id}`} stripeLabel={`Get the bundle · €${Math.round(b.price)}`} />
              ) : (
                <Link to="/login" data-testid={`bundle-login-${b.id}`} className="pill pill-primary w-full !bg-[#B25A45]">Log in to get the bundle →</Link>
              )}
            </div>
          </div>
        ))}

        {rows === null ? <Spinner /> : (
          <div className="space-y-10" data-testid="programs-list">
            {SERIES.map((g) => {
              const list = rows.filter((p) => (p.series || "extra") === g.key);
              if (!list.length) return null;
              return (
                <section key={g.key} data-testid={`library-series-${g.key}`}>
                  <h2 className="serif text-[26px] leading-tight text-[#1C221F]">{t(...g.title)}</h2>
                  {g.intro && <p className="text-sm text-[#6B7269] mt-1 mb-4">{t(...g.intro)}</p>}
                  <ul className={`space-y-4 ${g.intro ? "" : "mt-4"}`}>
                    {list.map((p) => <ProgramCard key={p.id} p={p} t={t} />)}
                  </ul>
                </section>
              );
            })}
            <section data-testid="library-more">
              <h2 className="serif text-[26px] leading-tight text-[#1C221F]">{t("lib.more", "More videos")}</h2>
              <p className="text-sm text-[#6B7269] mt-1 mb-4">{t("lib.more_intro", "Extra practices whenever you want them.")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { to: "/meditations", icon: Flower2, label: t("lib.more_meditation", "Meditation & breath") },
                  { to: "/asanas", icon: BookOpen, label: t("lib.more_asanas", "Posture index") },
                  { to: "/discover", icon: Compass, label: t("lib.more_all", "All classes") },
                ].map(({ to, icon: Icon, label }) => (
                  <Link key={to} to={to} data-testid={`library-more-${to.slice(1)}`} className="flex items-center gap-3 rounded-2xl bg-white border border-[#E5E6DF] hover:border-[#B25A45] px-4 py-3 text-sm font-semibold text-[#1C221F] transition">
                    <Icon className="h-4 w-4 text-[#B25A45]" /> {label}
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

function ProgramCard({ p, t }) {
  return (
    <li>
      <Link
        to={`/programs/${p.id}`}
        data-testid={`program-${p.id}`}
        className="block rounded-3xl overflow-hidden bg-white border border-[#E5E6DF] hover:border-[#B25A45] transition"
      >
        {p.cover_image && (
          <div className="aspect-[16/10] overflow-hidden bg-[#F2F2EC]">
            <img src={p.cover_image} alt="" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="p-6">
          {p.hidden && <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#F2F2EC] px-2.5 py-1 text-[11px] font-semibold text-[#6B7269]" data-testid={`program-hidden-${p.id}`}><EyeOff className="h-3.5 w-3.5" /> {t("lib.hidden", "Hidden — only admins see it")}</div>}
          <div className="eyebrow">{p.level} · {p.duration_weeks} {t("lib.weeks", "weeks")}</div>
          <div className="serif text-2xl mt-1">{p.title}</div>
          <p className="text-sm text-[#6B7269] mt-2 clamp-3 leading-relaxed">{p.description}</p>
          <div className="mt-4 flex items-center justify-between">
            <div data-testid={`program-price-${p.id}`} className="text-[#1C221F] font-semibold"><IOSPrice itemType="program" itemId={p.id} fallback={new Intl.NumberFormat(undefined, { style: "currency", currency: p.currency || "usd" }).format(p.price)} /></div>
            <span className="text-sm text-[#B25A45] font-semibold">{t("lib.view", "View program →")}</span>
          </div>
          {["subscription", "one_time"].includes(p.price_model) && <div className="mt-3 text-[#6B7269]"><AccessTermSummary term={p.access_term} prefix={`program-${p.id}`} /></div>}
        </div>
      </Link>
    </li>
  );
}
