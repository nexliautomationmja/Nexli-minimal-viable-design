// ---------------------------------------------------------------------------
// HighIntentLead (Marcel, 2026-12-08): one Meta event for the prospect who
// did all three things the funnel asks of them:
//
//   1. watched at least 75% of the training (the VSL, /better-clients);
//   2. booked the Bottleneck Analysis on its Cal calendar;
//   3. scrolled the educational library to its 3rd post, the price (the
//      welcome video is the 1st). Not every question on the call prep. It
//      was the 7th until 2026-12-10, when Marcel moved it to the price:
//      seeing $10K a month and keeping the call is the signal, and posts
//      4-7 added little but lost people who looked at the first few.
//
// And never a firm that said it makes under $750K (lib/revenue-floor), on
// the Cal form's revenue question or an old qualifier.
//
// ONE EVENT, BECAUSE A CUSTOM CONVERSION IS BUILT ON ONE EVENT. Meta's
// rules can filter an event by its URL or parameters but can't require a
// second event, so the site decides when all three are true and sends
// this once. In Events Manager: Custom conversions > Create, event
// HighIntentLead, no rules.
//
// WHERE IT IS DECIDED: the library is the last step, so the library page
// asks (components/library/use-high-intent) once the 3rd post has been on
// screen, and app/api/meta/high-intent checks the other two and sends it.
// The training's watch rows (vsl_tracking) are tied to the person by the
// browser's VSL session id, which the booking carries to Cal and the Cal
// webhook writes onto those rows with the booker's email. So it works
// right after booking (same browser, no lead cookie yet) and later from a
// booking email's link on another device (lead cookie, rows by email).
//
// ONCE PER PERSON: a vsl_tracking row of event_type HIGH_INTENT_MARKER
// records that it went, and the event id is fixed per lead, so Meta keeps
// one even if two tabs race.
//
// No server-only imports here: the VSL and the library read these too.
// ---------------------------------------------------------------------------

export const HIGH_INTENT_EVENT = 'HighIntentLead';

/**
 * The GHL tag on the contact once their HighIntentLead goes to Meta
 * (Marcel, 2026-12-10: "tag them as a high-intent lead"). Added once, with
 * the event, never by a test. GHL workflows can start from it.
 */
export const HIGH_INTENT_TAG = 'high-intent lead';

/** Share of the training watched. VslFunnel records 25/50/75/100 milestones, so keep it one of those. */
export const HIGH_INTENT_TRAINING_PCT = 75;

/** The library post they must reach, counted from the top of the whole feed (the welcome video is 1). 3 = the price. */
export const HIGH_INTENT_LIBRARY_POST = 3;

export const HIGH_INTENT_ENDPOINT = '/api/meta/high-intent';

/** vsl_tracking's event_type for "HighIntentLead went to Meta for this email". */
export const HIGH_INTENT_MARKER = 'meta_high_intent';

/** The VSL's per-browser id in localStorage (VslFunnel's watch rows carry it as session_id). */
const VSL_SESSION_KEY = 'vsl_session_id';

export const VSL_SESSION_RE = /^vsl_[A-Za-z0-9_]{1,64}$/;

/**
 * This browser's VSL session id, made on first use. VslFunnel and the
 * booking both call it, so the booking carries the same id as the watch
 * rows whichever mounts first. '' where there is no storage.
 */
export function vslSessionId(): string {
  if (typeof window === 'undefined') return '';
  try {
    let id = localStorage.getItem(VSL_SESSION_KEY);
    if (!id || !VSL_SESSION_RE.test(id)) {
      id = `vsl_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      localStorage.setItem(VSL_SESSION_KEY, id);
    }
    return id;
  } catch {
    return '';
  }
}
