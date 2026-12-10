'use client';

// ---------------------------------------------------------------------------
// HighIntentLead's library step (lib/meta-high-intent): how far down the
// whole feed this browser has scrolled, and the one request that asks the
// server to send the event once that reaches the 3rd post (the price).
//
// REACHED, NOT SEEN. A post counts once a third of it has been on screen,
// whatever it is. "Seen" (the call-prep tick) needs a video half watched;
// Marcel's bar is getting there by scrolling (2026-12-08).
//
// The depth is kept in localStorage, so it adds up over visits. Past the
// 3rd post the page asks once per load until the server says done (sent
// now or before), then never again in this browser. When the server sends
// it, the pixel fires it too with the same event id, and Meta keeps one.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { trackMetaEvent } from '@/lib/meta-events';
import { HIGH_INTENT_ENDPOINT, HIGH_INTENT_EVENT, HIGH_INTENT_LIBRARY_POST, vslSessionId } from '@/lib/meta-high-intent';

const DEPTH_KEY = 'nexli-library:depth';
const DONE_KEY = 'nexli-library:high-intent';
/** How much of a post has to be on screen for it to count as reached. */
const ON_SCREEN = 0.3;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private window: the count just won't outlast the visit */
  }
}

/**
 * @param ids the whole feed's post ids in page order, the welcome video
 *   first. Empty while a topic or saved filter is on: only the feed's own
 *   order counts.
 */
export function useHighIntent(ids: string[]) {
  const [depth, setDepth] = useState(0);
  const asked = useRef(false);

  useEffect(() => {
    const stored = Number(read(DEPTH_KEY)) || 0;
    if (stored > 0) setDepth((d) => Math.max(d, stored));
  }, []);

  useEffect(() => {
    if (depth > 0) write(DEPTH_KEY, String(depth));
  }, [depth]);

  // The deepest post to come on screen. Each post's <article id="p-<id>">.
  useEffect(() => {
    if (!ids.length || typeof IntersectionObserver === 'undefined') return;
    const position = new Map(ids.map((id, i) => [`p-${id}`, i + 1]));
    const obs = new IntersectionObserver(
      (entries) => {
        let deepest = 0;
        for (const e of entries) {
          if (e.intersectionRatio >= ON_SCREEN) deepest = Math.max(deepest, position.get(e.target.id) ?? 0);
        }
        if (deepest) setDepth((d) => Math.max(d, deepest));
      },
      { threshold: [0, ON_SCREEN] },
    );
    for (const id of position.keys()) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [ids]);

  // Far enough: ask the server, which checks the training and the booking.
  useEffect(() => {
    if (depth < HIGH_INTENT_LIBRARY_POST || asked.current) return;
    const test = new URLSearchParams(window.location.search).get('test_event_code') || '';
    if (!test && read(DONE_KEY)) return;
    asked.current = true;
    fetch(HIGH_INTENT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      keepalive: true,
      body: JSON.stringify({ vsl_session_id: vslSessionId(), depth, ...(test ? { test_event_code: test } : {}) }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((r: { done?: boolean; sent?: boolean; eventId?: string } | null) => {
        // A test is sent once, by the server only (route.ts says why it
        // still lands in Events Manager); no second copy from the pixel.
        if (!r || test) return;
        if (r.sent && r.eventId) {
          trackMetaEvent(HIGH_INTENT_EVENT, { content_name: 'Watched, booked and read the library' }, r.eventId);
        }
        if (r.done) write(DONE_KEY, '1');
      })
      .catch(() => {
        /* offline: the next visit asks again */
      });
  }, [depth]);
}
