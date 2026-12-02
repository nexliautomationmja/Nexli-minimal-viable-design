'use client';

// ---------------------------------------------------------------------------
// The library's server sync (Marcel, 2026-12-01), for a visitor the site
// knows: one who arrived from a booking email's resume link, or went
// through the qualifier on this browser. lib/library-tracking explains what
// is recorded; this only reports it.
//
// THE FIRST POST of a page load says "opened" and asks whether this visitor
// is known. The httpOnly cookie decides that on the server, so the page
// can't tell by itself. Unknown: { tracked: false }, and the page posts
// nothing more on this visit. It keeps working from localStorage alone,
// exactly as it did before.
//
// KNOWN: after that, each change to the seen posts (or the VSL) is posted
// a moment later, one request at a time, with the whole list each time, so
// a request lost in between costs nothing. The reply carries the posts seen
// on the lead's other devices, which the page merges into its own, so the %
// they see matches the % Marcel sees. Link clicks go out at once, with
// keepalive, so a click that leaves the page still lands.
// ---------------------------------------------------------------------------
import { useEffect, useRef } from 'react';
import type { VslAngle } from '@/lib/advisory-config';

const ENDPOINT = '/api/library/track';
const SETTLE_MS = 1500;

interface Click {
  ref: string;
  label: string;
}

export interface RemoteLibraryState {
  /** Every post the lead has seen, on any device. */
  seen: string[];
  angle: VslAngle | null;
}

const keyOf = (seen: Iterable<string>, angle: VslAngle | null) => `${angle ?? ''}|${[...new Set(seen)].sort().join(',')}`;

/** A link worth reporting, as { where it goes, its text }; null for in-page jumps and the legal pages. */
function clickOf(a: HTMLAnchorElement): Click | null {
  const raw = a.getAttribute('href');
  if (!raw || raw.startsWith('#')) return null;
  let url: URL;
  try {
    url = new URL(raw, window.location.href);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const label = (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (url.origin !== window.location.origin) return { ref: url.href.slice(0, 300), label };
  if (url.pathname === window.location.pathname || url.pathname === '/terms' || url.pathname === '/privacy') return null;
  return { ref: `${url.pathname}${url.search}`.slice(0, 300), label };
}

export function useLibrarySync({
  loaded,
  seen,
  angle,
  onRemote,
}: {
  /** localStorage has been read: the first post waits for it. */
  loaded: boolean;
  seen: string[];
  angle: VslAngle | null;
  onRemote: (state: RemoteLibraryState) => void;
}) {
  // 'idle' until the first reply says whether this visitor is known.
  const status = useRef<'idle' | 'on' | 'off'>('idle');
  const busy = useRef(false);
  const opened = useRef(false);
  // The state the server last confirmed, as keyOf; nothing to post while it matches.
  const confirmed = useRef<string | null>(null);
  const clicks = useRef<Click[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ seen, angle });
  latest.current = { seen, angle };
  const remote = useRef(onRemote);
  remote.current = onRemote;

  const post = useRef<(open: boolean, keepalive?: boolean) => Promise<void>>(async () => {});
  post.current = async (open, keepalive = false) => {
    if (status.current === 'off' || busy.current) return;
    const { seen: nowSeen, angle: nowAngle } = latest.current;
    const key = keyOf(nowSeen, nowAngle);
    if (!open && key === confirmed.current && clicks.current.length === 0) return;
    const batch = clicks.current.splice(0, 10);
    busy.current = true;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        keepalive,
        body: JSON.stringify({ open, seen: nowSeen, angle: nowAngle, clicks: batch }),
      });
      if (!res.ok) {
        // A bad request or a rate limit won't get better on this visit.
        if (res.status === 400 || res.status === 429) status.current = 'off';
        return;
      }
      const data = (await res.json()) as { tracked?: boolean; seen?: unknown; angle?: unknown };
      if (!data.tracked) {
        status.current = 'off';
        clicks.current = [];
        return;
      }
      status.current = 'on';
      const theirs = Array.isArray(data.seen) ? data.seen.filter((x): x is string => typeof x === 'string') : [];
      const theirAngle = typeof data.angle === 'string' ? (data.angle as VslAngle) : null;
      // What the page will hold once it merges the reply.
      confirmed.current = keyOf([...nowSeen, ...theirs], nowAngle ?? theirAngle);
      remote.current({ seen: theirs, angle: theirAngle });
    } catch {
      /* offline or the page is closing: the next change posts the whole list again */
    } finally {
      busy.current = false;
      // Anything that changed while this was out goes next.
      if (status.current === 'on' && (clicks.current.length || keyOf(latest.current.seen, latest.current.angle) !== confirmed.current)) {
        schedule();
      }
    }
  };

  const schedule = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      void post.current(false);
    }, SETTLE_MS);
  };

  // The visit: once localStorage is read, so its seen posts go with it.
  useEffect(() => {
    if (!loaded || opened.current) return;
    opened.current = true;
    void post.current(true);
  }, [loaded]);

  // Each change, a moment later.
  useEffect(() => {
    if (status.current === 'on') schedule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, angle]);

  // Link clicks, and whatever is still waiting when the tab is hidden or closed.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (status.current === 'off') return;
      const a = (e.target as Element | null)?.closest?.('a[href]');
      const click = a instanceof HTMLAnchorElement ? clickOf(a) : null;
      if (!click) return;
      clicks.current.push(click);
      if (status.current === 'on') void post.current(false, true);
    };
    const flush = () => {
      if (status.current !== 'on') return;
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      void post.current(false, true);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
}
