import { useCallback, useEffect, useMemo, useState } from "react";
import { Mail, Phone, Download, Check, Archive, RotateCcw, Inbox } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import Spinner from "@/components/Spinner";

const SOURCES = { teacher_training: "Teacher training", italy: "Italy championship", private_session: "Private session", retreat: "Retreat", website: "Website" };
const FILTERS = [["new", "To answer"], ["handled", "Answered"], ["archived", "Archived"], ["all", "All"]];

const when = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
};

/** Messages from the website forms (Italy page, private-session requests, teacher training) and the
 *  newsletter sign-ups. They used to reach the team by email only. */
export default function EnquiriesPane() {
  const [data, setData] = useState(null);
  const [news, setNews] = useState(null);
  const [filter, setFilter] = useState("new");
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    api.get("/admin/enquiries").then(({ data: d }) => setData(d)).catch(() => setData({ enquiries: [], new_count: 0, failed: true }));
    api.get("/admin/newsletter").then(({ data: d }) => setNews(d)).catch(() => setNews({ subscribers: [], total: 0 }));
  }, []);
  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => (data ? data.enquiries.filter((e) => filter === "all" || e.status === filter) : []), [data, filter]);

  const setStatus = async (e, status) => {
    setBusy(e.id);
    try {
      await api.post(`/admin/enquiries/${e.id}/status`, { status });
      setData((d) => ({ ...d, enquiries: d.enquiries.map((x) => (x.id === e.id ? { ...x, status } : x)), new_count: d.enquiries.filter((x) => (x.id === e.id ? status : x.status) === "new").length }));
      toast.success(status === "handled" ? "Marked as answered" : status === "archived" ? "Archived" : "Moved back to 'To answer'");
    } catch { toast.error("Could not update the enquiry."); }
    finally { setBusy(""); }
  };

  const downloadCsv = async () => {
    try {
      const res = await api.get("/admin/newsletter/export.csv", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a"); a.href = url; a.download = "tonyoga-newsletter.csv"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { toast.error("Could not download the list."); }
  };

  if (data === null) return <Spinner />;

  return (
    <div className="space-y-5" data-testid="enquiries-pane">
      <div className="rounded-2xl bg-white border border-[#E5E6DF] p-4">
        <div className="eyebrow flex items-center gap-2"><Inbox className="h-3.5 w-3.5 text-[#B25A45]" /> Website enquiries</div>
        <p className="text-xs text-[#6B7269] mt-1">Messages sent from the website forms: the Italy page, private-session requests and teacher-training questions. Answer by email, then mark them as answered.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)} data-testid={`enquiries-filter-${key}`} className={`pill !py-1.5 !px-3 !text-xs ${filter === key ? "pill-primary" : "pill-ghost"}`}>
            {label}{key === "new" && data.new_count > 0 ? ` · ${data.new_count}` : ""}
          </button>
        ))}
      </div>

      {data.failed ? <p className="text-sm text-[#B25A45] rounded-2xl bg-[#FBF1EE] p-5" role="alert">Could not load the enquiries. Please refresh.</p>
        : rows.length === 0 ? <p data-testid="enquiries-empty" className="text-sm text-[#6B7269] rounded-2xl bg-[#F2F2EC] p-5">{filter === "new" ? "Nothing waiting for an answer." : "No enquiries here."}</p> : (
          <ul className="space-y-2" data-testid="enquiries-list">
            {rows.map((e) => (
              <li key={e.id} data-testid={`enquiry-row-${e.id}`} className="rounded-2xl bg-white border border-[#E5E6DF] p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1C221F]">{e.name || "No name"}</div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs">
                      <a href={`mailto:${e.email}`} data-testid={`enquiry-email-${e.id}`} className="inline-flex items-center gap-1 text-[#B25A45] hover:underline break-all"><Mail className="h-3 w-3" /> {e.email}</a>
                      {e.phone && <span className="inline-flex items-center gap-1 text-[#545E56]"><Phone className="h-3 w-3" /> {e.phone}</span>}
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-[#6B7269]">
                    <div className="uppercase tracking-widest font-bold text-[#9AA096]">{SOURCES[e.source] || e.source}</div>
                    <div className="mt-0.5">{when(e.created_at)}</div>
                  </div>
                </div>
                {e.interest && <div className="text-xs font-semibold text-[#545E56] mt-3">{e.interest}</div>}
                <p className="text-sm text-[#1C221F] mt-1 whitespace-pre-wrap break-words" data-testid={`enquiry-message-${e.id}`}>{e.message}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {e.status !== "handled" && <button disabled={busy === e.id} onClick={() => setStatus(e, "handled")} data-testid={`enquiry-handled-${e.id}`} className="pill pill-primary !py-1.5 !px-3 !text-xs"><Check className="h-3.5 w-3.5" /> Answered</button>}
                  {e.status !== "archived" && <button disabled={busy === e.id} onClick={() => setStatus(e, "archived")} data-testid={`enquiry-archive-${e.id}`} className="pill pill-ghost !py-1.5 !px-3 !text-xs"><Archive className="h-3.5 w-3.5" /> Archive</button>}
                  {e.status !== "new" && <button disabled={busy === e.id} onClick={() => setStatus(e, "new")} data-testid={`enquiry-reopen-${e.id}`} className="pill pill-ghost !py-1.5 !px-3 !text-xs"><RotateCcw className="h-3.5 w-3.5" /> To answer</button>}
                </div>
              </li>
            ))}
          </ul>
        )}

      <div className="rounded-2xl bg-white border border-[#E5E6DF] p-4" data-testid="newsletter-card">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="eyebrow flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-[#B25A45]" /> Newsletter sign-ups</div>
            <p className="text-xs text-[#6B7269] mt-1">People who left their email under "Stay in touch" on the home page.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="serif text-2xl" data-testid="newsletter-total">{news ? news.total : "…"}</span>
            <button onClick={downloadCsv} disabled={!news || !news.total} data-testid="newsletter-download" className="pill pill-ghost !py-1.5 !px-3 !text-xs disabled:opacity-50"><Download className="h-3.5 w-3.5" /> Download list</button>
          </div>
        </div>
        {news && news.total > 0 && (
          <ul className="mt-3 max-h-56 overflow-y-auto divide-y divide-[#EFEFE9] text-sm" data-testid="newsletter-list">
            {news.subscribers.slice(0, 200).map((s) => (
              <li key={s.email} className="py-1.5 flex items-center justify-between gap-3"><span className="break-all">{s.email}</span><span className="text-[11px] text-[#6B7269] shrink-0">{when(s.created_at)}</span></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
