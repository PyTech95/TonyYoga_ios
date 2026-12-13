// Real numbers for the home page (how many courses, retreats, live classes a week, the next class).
// Loaded once per visit and shared by the sections that show them, so nothing is typed in by hand.
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

const EMPTY = { programs: null, retreats: null, perWeek: null, next: null };
let pending = null;

function load() {
  if (!pending) {
    const list = (path) => api.get(path).then(({ data }) => (Array.isArray(data) ? data : [])).catch(() => null);
    pending = Promise.all([list("/programs"), list("/workshops"), list("/class-instances?limit=60")]).then(([programs, retreats, classes]) => {
      const weekAhead = Date.now() + 7 * 86400000;
      const upcoming = (classes || []).filter((c) => !Number.isNaN(new Date(c.start_time).getTime()));
      return {
        programs: programs ? programs.length : null,
        retreats: retreats ? retreats.length : null,
        perWeek: classes ? upcoming.filter((c) => new Date(c.start_time).getTime() <= weekAhead).length : null,
        next: upcoming[0] || null,
      };
    });
    // A failed load may be retried on the next visit to the page.
    pending.catch(() => { pending = null; });
  }
  return pending;
}

export function useSiteFacts() {
  const [facts, setFacts] = useState(EMPTY);
  useEffect(() => {
    let live = true;
    load().then((f) => { if (live) setFacts(f); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return facts;
}

/** Tests only: forget what was loaded. */
export function resetSiteFacts() { pending = null; }
