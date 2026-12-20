import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Video, GraduationCap, User, MountainSnow, ArrowRight, ChevronDown, Check } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useAuth } from "@/lib/auth";
import { useSeo, SITE_URL } from "@/lib/seo";
import { useSeoConfig } from "@/lib/siteData";
import {
  COUNTRY_GUIDES, countryPath, citiesOfCountry, countryFaq, countryJsonLd, hoursFromBase, locationPath, mergeLocations,
} from "@/seo/seoData.mjs";

function clock(tz, now) {
  try { return new Intl.DateTimeFormat(undefined, { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(now); } catch { return ""; }
}
function diffText(tz, now) {
  const h = hoursFromBase(tz, now);
  if (h === 0) return "Same time as Málaga";
  return `${Math.abs(h)} h ${h > 0 ? "ahead of" : "behind"} Málaga`;
}

/** /locations/<country>: a written guide for one country and links to its city pages. */
export default function LocationCountry({ guide }) {
  const config = useSeoConfig();
  const { user } = useAuth();
  const cities = useMemo(() => citiesOfCountry(guide, mergeLocations(config)), [guide, config]);
  const faqs = countryFaq(guide);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  useSeo({ title: guide.title, description: guide.description, jsonLd: countryJsonLd({ ...guide, faq: faqs }, cities, SITE_URL) });

  const ways = [
    { to: "/schedule", icon: Video, title: "Live classes on Zoom", text: `Join Tony live from anywhere in ${guide.name}. Recordings land in your library within a day.` },
    { to: "/programs", icon: GraduationCap, title: "Video Library", text: "The original Yoga Challenge series and the new Core series, on demand." },
    { to: "/private-sessions", icon: User, title: "Private sessions", text: "One-to-one with Tony over Zoom: posture, breath and a plan for your body." },
    { to: "/workshops", icon: MountainSnow, title: "Retreats in Málaga", text: "Small-group retreats of up to sixteen students in Andalusia." },
  ];
  const others = COUNTRY_GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <div className="min-h-screen bg-[#FAFAF7]" data-testid="location-country" data-country={guide.slug}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-14 pb-6">
          <nav aria-label="Breadcrumb" className="text-xs text-[#6B7269] mb-4">
            <Link to="/" className="hover:text-[#B25A45]">Home</Link> <span aria-hidden="true">›</span>{" "}
            <Link to="/locations" className="hover:text-[#B25A45]">Locations</Link> <span aria-hidden="true">›</span>{" "}
            <span className="text-[#1C221F]">{guide.name}</span>
          </nav>
          <div className="eyebrow mb-3">{guide.name} · Online with Tony Sanchez</div>
          <h1 className="serif text-[2.1rem] leading-[1.06] sm:text-5xl lg:text-6xl font-medium max-w-4xl" data-testid="country-title">{guide.h1}</h1>
          <div className="mt-5 space-y-3 text-[15px] sm:text-base leading-relaxed text-[#545E56] max-w-3xl" data-testid="country-intro">
            {guide.intro.map((p) => <p key={p}>{p}</p>)}
          </div>
          <ul className="mt-5 flex flex-wrap gap-2" data-testid="country-facts">
            {guide.facts.map((f) => (
              <li key={f} className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E6DF] px-3.5 py-1.5 text-[13px] text-[#3D463F]">
                <Check className="h-3.5 w-3.5 text-[#3E7C57]" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/schedule" className="pill pill-primary">Live class schedule <ArrowRight className="h-4 w-4" /></Link>
            <Link to={user ? "/home" : "/register"} className="pill pill-ghost bg-white">{user ? "Open my practice" : "Start free"}</Link>
          </div>
        </section>

        {/* Cities */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8" aria-labelledby="country-cities">
          <h2 id="country-cities" className="serif text-2xl sm:text-3xl mb-5">Online yoga classes by city in {guide.name}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="country-cities">
            {cities.map((l) => (
              <li key={l.slug}>
                <Link to={locationPath(l.slug)} data-testid={`country-city-${l.slug}`} className="flex h-full flex-col rounded-2xl bg-white border border-[#E5E6DF] p-4 hover:border-[#B25A45] transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="serif text-lg leading-tight text-[#1C221F]">Yoga in {l.city}</div>
                      <div className="text-xs text-[#6B7269] mt-0.5">{l.state && l.state !== l.city ? l.state : l.country}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold text-[#1C221F]">{clock(l.timeZone, now)}</div>
                      <div className="text-[11px] text-[#839682]">{diffText(l.timeZone, now)}</div>
                    </div>
                  </div>
                  {l.note && <p className="mt-2.5 text-[13px] leading-relaxed text-[#545E56] clamp-3">{l.note}</p>}
                  <span className="mt-auto pt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#B25A45]">Class times in {l.city} <ArrowRight className="h-3.5 w-3.5" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Ways to practise */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
          <h2 className="serif text-2xl sm:text-3xl mb-5">Ways to practise with Tony from {guide.name}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ways.map((w) => (
              <li key={w.to}>
                <Link to={w.to} className="block h-full rounded-2xl bg-white border border-[#E5E6DF] p-5 hover:border-[#B25A45] transition-colors">
                  <w.icon className="h-5 w-5 text-[#B25A45]" />
                  <div className="serif text-lg mt-3 leading-tight">{w.title}</div>
                  <p className="text-sm text-[#6B7269] mt-1.5 leading-relaxed">{w.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10" aria-labelledby="country-faq">
          <h2 id="country-faq" className="serif text-2xl sm:text-3xl mb-5">Questions from students in {guide.name}</h2>
          <div className="divide-y divide-[#E5E6DF] rounded-3xl border border-[#E5E6DF] bg-white" data-testid="country-faq">
            {faqs.map((f, i) => (
              <details key={f.q} className="group px-5 py-4" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-[15px] text-[#1C221F] [&::-webkit-details-marker]:hidden">
                  <span>{f.q}</span>
                  <ChevronDown className="h-4 w-4 mt-1 shrink-0 text-[#839682] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[#545E56]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Other countries */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-14">
          <h2 className="eyebrow mb-3">Online yoga with Tony in other countries</h2>
          <div className="flex flex-wrap gap-2">
            {others.map((g) => (
              <Link key={g.slug} to={countryPath(g.slug)} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E6DF] bg-white px-3.5 py-2 text-[13px] text-[#545E56] hover:border-[#B25A45] hover:text-[#B25A45] transition-colors">
                <MapPin className="h-3.5 w-3.5" /> {g.name}
              </Link>
            ))}
            <Link to="/locations" className="rounded-full px-3.5 py-2 text-[13px] font-semibold text-[#B25A45] hover:underline">All locations →</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
