// ---------------------------------------------------------------------------
// Demo funnel — /demo-opt-in → /demo → /demo/qualify → /demo/call | /demo/offer
//
// Page 1 captures the lead and fires Meta `Lead`. Page 2 is the interactive
// sandbox plus the bridge video. Page 3 is the existing six qualification
// questions. Qualified firms are pitched the agency on a call; everyone else
// is pitched the website + portal, self-serve.
// ---------------------------------------------------------------------------

import { evergreenFirm, EVERGREEN_LOGO_ON_LIGHT } from '@/data/firm-sites/evergreen';

export const DEMO_OPT_IN_PATH = '/demo-opt-in';
export const DEMO_PATH = '/demo';
export const DEMO_QUALIFY_PATH = '/demo/qualify';
export const DEMO_CALL_PATH = '/demo/call';
export const DEMO_OFFER_PATH = '/demo/offer';
export const DEMO_THANK_YOU_PATH = '/demo/thank-you';

/**
 * Where a booked growth call lands. The only confirmation page.
 *
 * The A variant (/booking-confirmed, components/BookingConfirmed.tsx) is
 * gone. It was the older prep page — welcome video, Rainmaker walkthrough,
 * intel form — and the split test it was the control for never ran. B
 * replaced it with the pre-call brief: the website, the portal, the ad
 * library, the system diagram, the price and the FAQ. /booking-confirmed
 * 308s here in next.config so anything already in the wild still lands.
 *
 * Optional ?name=, which the call page appends so the page greets them.
 * Ungated: the resume link has to open on a phone that has never visited.
 *
 * No longer where a booking lands (see AFTER_BOOKING_PATH). It stays up:
 * older emails and the library's "full pricing" and "portal demo" links
 * still point at its sections.
 */
export const BOOKING_CONFIRMED_B_PATH = '/booking-confirmed-b';

/** The educational library: the feed a booked firm owner binges before the call. */
export const LIBRARY_PATH = '/educational-library';

/**
 * Where a booked call lands, and where the GHL emails' signed resume link
 * goes (Marcel, 2026-12-01: "going forward this should be the page that
 * they are taken to when they book their call"). Every booking page sends
 * ?name= (the greeting), ?angle= for a VSL (its questions first) and
 * ?roas=1 when the booking includes the ROAS calculator. The redirect
 * straight after booking also adds ?booked=1 (BOOKED_PARAM), so the page
 * says the call is booked; the resume link leaves it off.
 */
export const AFTER_BOOKING_PATH = LIBRARY_PATH;

/** ?booked=1: the visitor has just booked; the library confirms it. */
export const BOOKED_PARAM = 'booked';

/**
 * The welcome video on the confirmation page.
 *
 * A constant rather than an inline literal because it used to be one, in
 * two components at once, and the two drifted. There is one page left now,
 * but the Mux id caveats below are the real reason this stays here.
 *
 * PLAYBACK id, not the asset id: https://stream.mux.com/<id>.m3u8 returns
 * 200 for a playback id and 400 for an asset id. The current cut (Marcel,
 * 2026-11-09) was checked that way before this swap.
 *
 * The current cut is Marcel's of 2026-11-19 (1080p, the same office set as
 * the new Better Clients VSL), checked the same way. Its first frame is the
 * presenter smiling with no caption yet, so poster time 0 still holds.
 *
 * Previous cuts, all still in Mux, so reverting is this line and nothing
 * else:
 *   ReRcdF6QfmeNu0200UtGT00g3aV4s4ciDkF2XUOBUWK6yM  (2026-11-09 to 11-19)
 *   brQvpc77PpgGE2004Uu7c7njC5n9rwo01GPWHG02KY6S74  (until 2026-11-09)
 *   1YNqqVjhqvAdjOCpFnyCXSewrZt2Iu3HcnvzbcYZ9Gs     (before that)
 */
export const BOOKING_WELCOME_VIDEO_ID = 'GM69SSCMNHKcvckskUu7dec3BzPV2O02mC02SudOp00nYU';
export const BOOKING_WELCOME_VIDEO_TITLE = 'Booking Confirmed - Thank You';

/**
 * Which second of the video the poster frame comes from.
 *
 * Mux does NOT default to the first frame. Ask image.mux.com for a
 * thumbnail with no `time` and it returns one from the middle of the
 * asset — here that was a frame with an on-screen graphic and a burned-in
 * caption reading "GETS BUILT END", which is what both confirmation pages
 * were showing before anyone pressed play.
 *
 * 0 is the clean open: no caption, no motion blur. The captions in this cut
 * start before 1s (frame 1 already reads "YOU'RE BOOKED THAT'S"), so
 * anything past 0 risks putting text in the poster. Re-checked for the
 * 2026-11-09 cut.
 *
 * To preview another frame before changing this:
 *   https://image.mux.com/<playback id>/thumbnail.jpg?time=<seconds>
 */
export const BOOKING_WELCOME_VIDEO_POSTER_TIME = 0;

// BOOKING_SYSTEM_VIDEO_ID / _TITLE lived here for the Rainmaker walkthrough
// on page A and went with it. The asset is still in Mux
// (i02jTMTuY028ZUWRHJsjSRBEEYBJGPcl005sEV3iOARIn00) if it is ever wanted.

/** leads.form_source for anyone who opts in to the demo. */
export const DEMO_FORM_SOURCE = 'demo-optin';

// ── Tags pushed to GoHighLevel ────────────────────────────────────────────
/** Everyone who opts in. Marks them as a lead in the CRM. */
export const TAG_DEMO_OPT_IN = 'demo opt-in';
/** Qualified: pitched the $5,000/mo agency engagement on a call. */
export const TAG_AGENCY_PITCH = 'agency pitch';
/** Not qualified: pitched the self-serve website + portal. */
export const TAG_WEB_PITCH = 'web pitch';
export const TAG_CALL_BOOKED = 'call booked';

// ── Stage tags: which page the lead actually reached ──────────────────────
// The pitch tags above are ASSIGNMENT — set by the qualifier the moment the
// split is decided. These are ARRIVAL. They are deliberately separate names:
// a qualified agency lead is allowed to browse /demo/offer, and tagging that
// visit 'web pitch' would mislabel them and feed the wrong nurture sequence.
/** Opened the /demo sandbox. 'demo opt-in' only means they gave us an email. */
export const TAG_DEMO_VIEWED = 'demo';
export const TAG_AGENCY_PITCH_VIEWED = 'agency pitch viewed';
export const TAG_WEB_PITCH_VIEWED = 'web pitch viewed';

/** Which side of the split a lead landed on. Stored and sent to GHL. */
export type FunnelPath = 'agency' | 'web' | 'not-a-fit';

export const FUNNEL_PATH_TAG: Record<FunnelPath, string> = {
  agency: TAG_AGENCY_PITCH,
  web: TAG_WEB_PITCH,
  // The advisory funnel's third outcome: a paying customer whose firm is
  // below the bar for the done-for-you engine. Deliberately NOT 'web' —
  // that tag means "pitched the website", and routing a $297 buyer into the
  // website nurture would be the exact mislabelling the tags above warn
  // about. The demo funnel never produces this value.
  'not-a-fit': 'advisory not a fit',
};

// ── The fixed demo firm ───────────────────────────────────────────────────
/**
 * One invented CPA firm, shown identically to every visitor as both the
 * website preview and the portal sandbox. Also the internal starting template
 * for a real client build: copy data/firm-sites/evergreen.ts.
 */
export const DEMO_FIRM_SLUG = 'evergreen';
export const DEMO_FIRM_NAME = 'Evergreen Tax & Advisory';
export const DEMO_FIRM_OWNER = 'Dana Whitfield';
/**
 * Forest-leaning emerald, not the site's `#14532D`. `--pd-accent` is used as
 * *text* on the portal's dark card (`#0f1c16`), where `#14532D` is 2.4:1 and
 * unreadable. `#1F9D63` is 5.1:1 there and still reads unmistakably forest.
 */
export const DEMO_FIRM_ACCENT = '#1F9D63';
/** The site's gold, used only as the trailing edge of gradients. */
export const DEMO_FIRM_ACCENT_2 = '#D4A24C';
/**
 * The firm lockup for the portal sidebar, picked per theme.
 *
 * The site only ever draws its logo on deep green, so one warm-white variant
 * does. The portal sidebar is #ffffff in light theme, where that variant is
 * invisible — hence the dark-ink build in data/firm-sites/evergreen.ts.
 */
export function demoFirmLogo(theme: 'light' | 'dark'): string {
  return theme === 'light' ? EVERGREEN_LOGO_ON_LIGHT : evergreenFirm.logo!.src;
}

/** Path to the rendered demo site, iframed by the sandbox. */
export const DEMO_FIRM_SITE_PATH = `/sites/${DEMO_FIRM_SLUG}`;

// ── Videos (Mux) ──────────────────────────────────────────────────────────
/**
 * Step 2's 5-minute bridge video ("The Revenue Gap").
 * TODO: upload to Mux and paste the playback id. Empty renders a placeholder.
 */
export const DEMO_BRIDGE_VIDEO_PLAYBACK_ID = '';
export const DEMO_BRIDGE_VIDEO_TITLE = 'The Revenue Gap';

/**
 * Step 4A's offer video, above the booking calendar.
 *
 * The same Mux asset the VSL offer page plays (passed inline at
 * app/vslfunnel-offer/vslfunnel-offer-client.tsx). Qualified visitors arriving
 * here came through those ads, so they get the pitch they already started.
 *
 * Keep the title matching the offer page's: Mux Data keys its analytics on
 * `video_title`, so two names would split one asset's numbers in half. The two
 * pages stay separable by their tracking session prefix instead
 * (`demo_offer` here, `vsl_` there).
 */
export const DEMO_OFFER_VIDEO_PLAYBACK_ID = 'PE95PF1vknWBf3wpNkiYJND35n4XyWcraisBDYv5OmY';
export const DEMO_OFFER_VIDEO_TITLE = 'Jasmine VSL - Tax Planning Clients';

// ── Booking (qualified path) ──────────────────────────────────────────────
/** TODO: a dedicated "Advisory Engine Growth Call" event type in Cal.com. */
export const DEMO_CAL_LINK = 'nexli-automation-6fgn8j/nexli-demo';
export const DEMO_CAL_NAMESPACE = 'demo-growth-call';

/**
 * The call the four VSLs book, by name. The buttons, the heading over the
 * calendar, the library's call-prep card and the GHL booking notes read it.
 *
 * "Bottleneck Analysis" since 2026-12-07 (Marcel: "Instead of doing a
 * Digital Rainmaker audit, let's frame it as a bottleneck analysis ... more
 * towards it being an analysis call rather than a sales call. If it ends up
 * being where we are selling them, then I want to make it more so framed
 * that I'm helping them"). It was "Digital Rainmaker Audit" from
 * 2026-11-29, "CPA Acquisition Review" before that. The VSL videos still
 * say the old name until Marcel re-cuts them.
 *
 * Cal's event type is named separately (its confirmation screen and the
 * calendar invite show Cal's name); it was renamed to match the same day.
 * Renaming it in Cal moves its link too: see VSL_CAL_LINK.
 */
export const VSL_CALL_NAME = 'Bottleneck Analysis';

/**
 * The calendar on the four VSLs, under the pricing (Marcel, 2026-11-19):
 * the "Digital Rainmaker Audit" event type (it was "CPA Acquisition Review"
 * until 2026-11-29), VSL_CALL_MINUTES long. Its own event type
 * so its booking questions are its own without touching nexli-demo, which
 * the /call pages, /book and /accelerator/next still use. As Marcel set
 * them (2026-11-19): name, email, "What are you hoping that this system
 * solves for you?" (`systemsolution`), Website URL (`Website-URL`) and
 * phone for appointment reminders, all required; notes optional. No SMS
 * consent checkbox yet: add one identified `sms_consent` and the webhook
 * records the opt-in; until then marketing SMS is never switched on from
 * a VSL booking.
 *
 * ON THE EVENT TYPE IN CAL, NOT HERE (event type id 7982824): those booking
 * questions (identifiers `Website-URL` and `sms_consent` are read by
 * app/api/cal/booking via lib/cal-webhook), "Redirect
 * on booking" left EMPTY, and the webhook to /api/cal/booking that records
 * every booking. There is no client-side record for this calendar.
 *
 * THE SLUG MUST MATCH CAL'S. Renaming the event in Cal on 2026-11-29 also
 * moved its link from /cpa-acquisition-review to /drs-audit, and the old
 * one 404s: every VSL calendar showed Cal's "page not found" until this was
 * changed. Same event type (id 7982824), so the webhook and the questions
 * came with it. Check https://cal.com/<this> loads after any rename.
 *
 * It happened again on 2026-12-07: the event became "Bottleneck Analysis"
 * in Cal and its link moved from /drs-audit to /bottleneck-analysis (same
 * event type, 7982824), and /drs-audit 404s.
 */
export const VSL_CAL_LINK = 'nexli-automation-6fgn8j/bottleneck-analysis';

/**
 * The VSL call's length, in minutes. Must match the event type in Cal: the
 * calendar sets it, this only says it (the booking section's "60-minute
 * analysis", the library's call prep, Candor). 60 since 2026-12-08 (Marcel:
 * time to close and go through their notes); it was 45.
 *
 * Daniela's library welcome video still SAYS "you can't learn our whole
 * business in a 45-minute call" (about 0:42); only a new cut changes that.
 */
export const VSL_CALL_MINUTES = 60;

/** The Meta content_name for a VSL-calendar booking, pixel and CAPI alike:
 *  the two must match or the events stop deduplicating.
 *
 *  Still the call's old name on purpose (2026-11-29). Visitors never see
 *  it, and Meta reports, audiences and custom conversions may filter on it,
 *  so renaming it would split the history mid-campaign. */
export const VSL_BOOKING_CONTENT_NAME = 'CPA Acquisition Review';

// ── Copy shared across the funnel ─────────────────────────────────────────
/**
 * The opt-in promise. Result-adjacent on purpose: it names the outcome the
 * visitor is walking toward, but what they actually get for an email is the
 * demo — promising leads here would be a bait-and-switch and would set the
 * qualifier up to disappoint.
 */
export const DEMO_HEADLINE = 'See what a $15,000 advisory client sees before they pay you';
