// Small pure helpers for the library's components. Kept out of
// lib/education-library so the client never downloads the data module's
// sources (the offer, the FAQ, Candor's matchers): the page passes the
// finished posts down as props, and only types cross over.
import type { LibraryPost, VideoMedia } from '@/lib/education-library';

/** The poster for a video: our own still when set, otherwise Mux's frame at posterTime. */
export const posterOf = (v: VideoMedia, width = 720) =>
  v.poster ?? `https://image.mux.com/${v.playbackId}/thumbnail.webp?time=${v.posterTime}&width=${width}`;

/** "0:32", "5:41". */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

/** A post's length for its header: a video's runtime, or a count of slides. */
export function postLength(p: LibraryPost): string | null {
  const m = p.media;
  if (m.kind === 'video') return clock(m.seconds);
  if (m.kind === 'carousel') return `${m.slides.length} slides`;
  return null;
}

/** Seconds of watching that count as having seen a video: half a short one, up to 90s of a long one. */
export const watchToSee = (v: VideoMedia) => (v.seconds <= 60 ? v.seconds * 0.5 : Math.min(v.seconds * 0.5, 90));

/** "Bring your *numbers.*" → [plain, highlighted, plain…]: odd pieces render in the brand gradient. */
export const splitStars = (s: string) => s.split('*');

export const GRADIENT_TEXT = 'bg-gradient-to-r from-[#60a5fa] via-[#38bdf8] to-[#22d3ee] bg-clip-text text-transparent';

// ── Progress in a link ─────────────────────────────────────────────────────
//
// "Save" texts the prospect their library link (Marcel, 2026-12-01), and the
// link opens in their phone's browser, which often isn't the one they
// started in (a Meta ad opens in Instagram's or Facebook's own browser). So
// the posts they've seen ride in the link as ?s=: three base-36 characters
// per post, a hash of its id. Short enough for a text message, and adding
// or reordering posts doesn't break an old link.

/** A post id's three-character code: FNV-1a, mod 36³. */
function code3(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h % 46656).toString(36).padStart(3, '0');
}

/** The seen posts, as ?s=. */
export const seenToParam = (seen: string[]) => seen.map(code3).join('');

/** ?s= back to post ids, matched against the posts there are now. */
export function seenFromParam(param: string, postIds: string[]): string[] {
  if (!/^[0-9a-z]*$/.test(param)) return [];
  const codes = new Set(param.match(/.{3}/g) ?? []);
  return postIds.filter((id) => codes.has(code3(id)));
}
