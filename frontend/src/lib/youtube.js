// YouTube helpers — parse ids, build timestamped embeds, mm:ss <-> seconds.
import { ytViaWrapper, ytWrapperUrl } from "@/lib/ytApi";

export function parseYouTubeId(url) {
  if (!url) return null;
  const s = String(url).trim();
  const patterns = [
    /youtube\.com\/watch\?v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
    /youtube-nocookie\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtube\.com\/live\/([\w-]{11})/,
    /youtube\.com\/watch\?(?:[^#\s]*&)?v=([\w-]{11})/,
    /studio\.youtube\.com\/video\/([\w-]{11})/,   // the link copied from YouTube Studio
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) return m[1];
  }
  if (/^[\w-]{11}$/.test(s)) return s;
  return null;
}

// Start time written in a YouTube link ("...&t=68", "?t=1m8s", "?start=68"), in seconds; 0 when none.
export function parseYouTubeStart(url) {
  const m = String(url || "").match(/[?&#](?:t|start)=([0-9hms]+)/i);
  if (!m) return 0;
  const v = m[1].toLowerCase();
  if (/^\d+$/.test(v)) return parseInt(v, 10);
  const part = (u) => { const x = v.match(new RegExp(`(\\d+)${u}`)); return x ? parseInt(x[1], 10) : 0; };
  return part("h") * 3600 + part("m") * 60 + part("s");
}

export function isYouTube(url) {
  return !!parseYouTubeId(url);
}

// Build an embed URL that starts (and optionally ends) at the given seconds.
// Uses the privacy-enhanced (no-cookie) domain — better for unlisted/paid content.
// In the mobile apps YouTube refuses embeds from the app's own page (error 153), so the video is
// embedded through https://tonyoga.com/yt-player.html instead (YouTube's normal controls).
export function youTubeEmbed(url, start, end) {
  const id = parseYouTubeId(url);
  if (!id) return null;
  if (ytViaWrapper()) return ytWrapperUrl(id, { start, end, plain: true });
  const params = new URLSearchParams({ rel: "0", modestbranding: "1", playsinline: "1" });
  if (start) params.set("start", Math.floor(start));
  if (end) params.set("end", Math.floor(end));
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function youTubeThumb(url) {
  const id = parseYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function secToMMSS(s) {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function mmssToSec(str) {
  if (str == null || str === "") return null;
  const parts = String(str).split(":").map((x) => parseInt(x, 10) || 0);
  let s = 0;
  for (const p of parts) s = s * 60 + p;
  return s;
}
