import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, AlertTriangle, Info, ChevronRight, ChevronDown } from "lucide-react";
import { api } from "@/lib/api";

const LOOK = {
  critical: { Icon: ShieldAlert, dot: "bg-[#B3261E]", text: "text-[#B3261E]", label: "Fix now" },
  warning: { Icon: AlertTriangle, dot: "bg-[#B26A00]", text: "text-[#B26A00]", label: "Check" },
  info: { Icon: Info, dot: "bg-[#839682]", text: "text-[#5C7355]", label: "Optional" },
};

/** "Setup check" at the top of the admin overview: what is switched off or unsafe, and where to fix it.
 *  Hidden when everything is in order. */
export default function SetupCheck() {
  const [data, setData] = useState(null);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    let live = true;
    api.get("/admin/setup-check").then(({ data: d }) => { if (live) setData(d); }).catch(() => {});
    return () => { live = false; };
  }, []);
  if (!data || !data.items?.length) return null;
  const urgent = data.items.filter((i) => i.level !== "info");
  const shown = showAll ? data.items : urgent.length ? urgent : data.items;
  const hidden = data.items.length - shown.length;
  const critical = data.critical > 0;
  return (
    <section data-testid="admin-setup-check" className={`rounded-3xl border p-5 mb-5 ${critical ? "bg-[#FDF3F1] border-[#F0C9C2]" : "bg-white border-[#E5E6DF]"}`}>
      <div className="flex items-center gap-2 mb-3">
        <ShieldAlert className={`h-4 w-4 ${critical ? "text-[#B3261E]" : "text-[#B26A00]"}`} />
        <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#839682]">Setup check</h2>
        {critical && <span data-testid="admin-setup-critical" className="ml-auto rounded-full bg-[#B3261E] text-white text-[11px] font-bold px-2.5 py-0.5">{data.critical} to fix now</span>}
      </div>
      <ul className="divide-y divide-[#EFE4E1]">
        {shown.map((i) => {
          const look = LOOK[i.level] || LOOK.info;
          return (
            <li key={i.key}>
              <Link to={`/admin?tab=${i.tab}${i.view ? `&view=${i.view}` : ""}`} data-testid={`admin-setup-${i.key}`} className="flex items-start gap-3 py-3 group">
                <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${look.dot}`} />
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-semibold text-[#1C221F] group-hover:text-[#B25A45]">{i.title}</span>
                  <span className="block text-[13px] text-[#545E56] leading-relaxed mt-0.5">{i.detail}</span>
                </span>
                <span className={`hidden sm:block text-[11px] font-bold uppercase tracking-wider mt-1 ${look.text}`}>{look.label}</span>
                <ChevronRight className="h-4 w-4 text-[#C3C6BE] mt-1 shrink-0" />
              </Link>
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <button type="button" onClick={() => setShowAll(true)} data-testid="admin-setup-more" className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#B25A45]">
          <ChevronDown className="h-3.5 w-3.5" /> {hidden} optional {hidden === 1 ? "item" : "items"}
        </button>
      )}
    </section>
  );
}
