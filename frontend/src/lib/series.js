// Video Library groups, in Tony's order (15 Dec 2026): the original Yoga Challenge videos first,
// then the new Core series just below, then later programs and extras. Every screen that lists
// courses shows them in these groups (program.series comes from the API).
export const SERIES = [
  { key: "challenge", title: ["lib.challenge", "Yoga Challenge series"], short: ["lib.challenge_short", "Yoga Challenge"], intro: ["lib.challenge_intro", "Tony's original videos, filmed in San Francisco — where the practice began."] },
  { key: "core", title: ["lib.core", "Core series"], short: ["lib.core_short", "Core"], intro: ["lib.core_intro", "Tony's new videos, filmed in 2026 — the practice as he teaches it today."] },
  { key: "pro", title: ["lib.pro", "Pro series"], short: ["lib.pro", "Pro series"], intro: ["lib.pro_intro", "Programs in three levels."] },
  { key: "extra", title: ["lib.extra", "More programs"], short: null, intro: null },
];

const KEYS = SERIES.map((g) => g.key);
export const seriesKey = (p) => (KEYS.includes(p?.series) ? p.series : "extra");
export const seriesOf = (p) => SERIES.find((g) => g.key === seriesKey(p));

/** The groups that have courses, in library order, each with its `rows`. */
export function groupBySeries(rows) {
  const list = Array.isArray(rows) ? rows : [];
  return SERIES.map((g) => ({ ...g, rows: list.filter((p) => seriesKey(p) === g.key) })).filter((g) => g.rows.length > 0);
}
