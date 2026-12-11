// ---------------------------------------------------------------------------
// Book of Business Accelerator — $297 one-time product.
//
// The funnel: /advisory-pricing (opt-in) -> /offer (VSL + checkout) -> Stripe
// -> /thank-you (deliver + pitch the agency) -> /qualify -> /call | /next-steps
//
// A single five-page PDF: find your top 20 by stated criteria, a phone
// script, and a pricing table that turns projected savings into one fixed
// fee. It does not score or rank anything algorithmically — the copy across
// this funnel has to stay inside what the PDF actually does.
//
// Replaces the retired $97 CPA Scaling Roadmap, whose machinery this reuses.
// The charged amount comes from the Stripe Price; the values here are for
// display and for the InitiateCheckout / Purchase pixel events.
// ---------------------------------------------------------------------------

import { AGENCY_ENGAGEMENT_LOW } from './agency-offer';
import { AUDIENCE_REVENUE } from './site';

export const ADVISORY_PRODUCT_ID = 'advisory-pricing';
export const ADVISORY_PRODUCT_NAME = 'Book of Business Accelerator';

/** Display price. Keep in sync with the Stripe Price. */
/**
 * What is actually charged, and what Stripe must be configured to charge.
 *
 * ⚠️  STRIPE_ADVISORY_PRICE_ID has to point at a Price of this amount. The
 * page renders this number and Stripe charges whatever the Price id says —
 * nothing reconciles the two, so a stale id means the page advertises $97
 * and the card is billed something else. Change one, change both.
 */
export const ADVISORY_PRICE_VALUE = 97;
export const ADVISORY_PRICE_DISPLAY = '$97';

/**
 * The struck-through anchor. This is what the guide was sold at and is a
 * real former price, not an invented one — which is the only kind of
 * anchor worth showing. Nothing charges against it.
 */
export const ADVISORY_LIST_PRICE_VALUE = 297;
export const ADVISORY_LIST_PRICE_DISPLAY = '$297';

/** $200. Derived so the three numbers can never disagree. */
export const ADVISORY_SAVINGS_VALUE = ADVISORY_LIST_PRICE_VALUE - ADVISORY_PRICE_VALUE;
export const ADVISORY_SAVINGS_DISPLAY = `$${ADVISORY_SAVINGS_VALUE}`;
export const ADVISORY_CURRENCY = 'USD';

/**
 * The one-time $297 Price. Required — there is deliberately no fallback.
 *
 * The retired roadmap funnel fell back to the Stripe Product's default price
 * and then to an ad-hoc price_data of $97. Carried forward, a missing env var
 * would have charged $97 while the page said $297 and the pixel reported 297,
 * with nothing logged. Better to fail loudly at checkout than to undercharge
 * silently. Mirrors getFoundationStripePriceId().
 */
export function getAdvisoryPriceId(): string {
  const id = process.env.STRIPE_ADVISORY_PRICE_ID;
  if (!id) {
    throw new Error(
      'STRIPE_ADVISORY_PRICE_ID is not set. Create a one-time $297 Price for the ' +
        'Book of Business Accelerator in the Stripe Dashboard and set its id.'
    );
  }
  return id;
}

// ── Delivery ──────────────────────────────────────────────────────────────

/**
 * The product, as one PDF.
 *
 * Deliberately NOT in public/ — anything there is a guessable URL and this
 * file is the entire $297. It is served by /api/advisory-pricing/download,
 * which checks the purchase on the lead row first.
 *
 * Because it sits outside public/, next.config.ts must list it under
 * outputFileTracingIncludes or the route 404s in production while working
 * perfectly on localhost.
 */
export const ADVISORY_PDF_RELATIVE_PATH = 'assets/book-of-business-accelerator.pdf';

/** What the browser saves it as. */
export const ADVISORY_PDF_FILENAME = 'Nexli-Book-of-Business-Accelerator.pdf';

/**
 * The welcome video on the thank-you page, under the download.
 *
 * Mux PLAYBACK id, not the asset id — they look alike and only this one
 * resolves (https://stream.mux.com/<id>.m3u8 returns 200 for a playback id
 * and 400 for an asset id). Empty renders nothing at all rather than a
 * placeholder box: on a page someone reaches seconds after paying, an empty
 * frame reads as broken.
 */
export const ADVISORY_THANKYOU_VIDEO_PLAYBACK_ID =
  'wK01XjYeVa25uxR01X5rqofMIwSORwCIiqQ01YP2Np4Fts';

export const ADVISORY_THANKYOU_VIDEO_TITLE = 'Book of Business Accelerator — Welcome';

// ── The VSL ───────────────────────────────────────────────────────────────
//
// ONE VSL SINCE 2026-12-07 (Marcel): /better-clients, playing a 21-minute
// training framed as the last one to watch before offering advisory. The
// other three angles (/agency "I hired an agency and got trash leads",
// /systems "I need to grind harder", /acquisition "referrals work better")
// were retired the same day. Their paths, inner steps included, redirect to
// /better-clients in next.config.ts with the query string kept, so live ads
// and links in sent email still land. Their pages are in git history and
// their cuts are still in Mux:
//   HAZZBs300PeSh8XQOYHnLfTJhBiUVXLa7JzsP9b02H9wk  Agency, Daniela, 5:41 (30 Nov)
//   MOzPjnV4QY3Y85OYCcUcyNLtdHatO1r7YY9qtNLDoic   Systems
//   zome02rUGBQhgmO345aBmJDsSiOq4TEk01lnZZseWiuls  Acquisition, 3:40 (19 Nov)
//
// VERIFY A PLAYBACK ID BEFORE WIRING IT. https://stream.mux.com/<id>.m3u8 and
// https://image.mux.com/<id>/thumbnail.jpg both return 200 for a playback id
// and 400 for an asset id. Note the id never appears in the server HTML —
// mux-player sets it as a DOM property on hydration — so curl cannot confirm
// the page is using it. Check in a browser.

// The training (Marcel, 2026-12-07): Daniela at her desk, 21:08, 1080p,
// captions burned in. Replaced rlcMse01a9sucuSWlNYOEFesJ1sVrfqcSuvi3mp6cw7Y,
// the 3:43 Better Clients cut of 19 Nov, which replaced
// mMdc7SPqpRspzwM5ozRfApnNr4fEkiP02vRZOcKvSWBg.
export const BETTER_CLIENTS_VSL_PLAYBACK_ID =
  '22nOvkZM74Sj8n02PXYKX2qyvMEXHg8drKfhe6E4jBH4';
// A new title for a new cut, so Mux reports its watch time and drop-off apart
// from the 3-minute VSL's ('Better Clients VSL').
export const BETTER_CLIENTS_VSL_TITLE = 'Daniela Training - Better Clients (Dec 7)';

/**
 * How long the training is: 1268.4 s, summed from its HLS segments. The
 * sections list uses the seconds until the player reports its own duration;
 * the copy around it uses the minutes ("this 21-minute training"). The
 * player shows 21:08, so the page says 21, even though the video's own card
 * at 0:20 says "This training 25 minutes" (it was written before the edit).
 * Change it with the cut.
 */
export const BETTER_CLIENTS_VSL_SECONDS = 1268;
export const BETTER_CLIENTS_VSL_MINUTES = Math.floor(BETTER_CLIENTS_VSL_SECONDS / 60);

/**
 * Which second the poster frame comes from. Mux serves a mid-asset frame when
 * given no time, so a value is always required.
 *
 * 45, not 0: the training opens on a motion-blur transition, and 0:45 is
 * Daniela framed and smiling between captions, with no words on screen.
 * Preview any other frame at
 * https://image.mux.com/<playback id>/thumbnail.jpg?time=45 before changing it.
 */
export const BETTER_CLIENTS_VSL_POSTER_TIME = 45;

/**
 * The designed thumbnail shown before play (Marcel, 2026-12-08): "THE LAST
 * TRAINING YOU NEED", Daniela between FILING and TAX PLANNING, the Meta
 * mark carrying one to the other. A thumbnail made to be clicked gets more
 * plays than a frame from the video. It overrides the frame at
 * BETTER_CLIENTS_VSL_POSTER_TIME, which stays as the fallback.
 *
 * 1600px WebP at quality 78 (140KB, from his 2560x1440 JPEG at 1.3MB):
 * sharp enough for a 2x laptop and a 3x phone, and it is the biggest thing
 * on the first screen. The page preloads it. A new thumbnail: same size and
 * format, and a new file name, so nobody's cache keeps the old one.
 */
export const BETTER_CLIENTS_VSL_POSTER = '/vsl/better-clients-poster.webp';

// ── VSL chapters ──────────────────────────────────────────────────────────
//
// YouTube-style chapters (Marcel, 2026-11-30): the timeline splits into
// segments with the chapter name on hover, and on phones and tablets a
// "Chapters" bar under the video lists them (components/funnel/VslChapters),
// so a firm owner can jump to the part they care about.
//
// ON A LOCKED VIDEO THEY ARE READ-ONLY (Marcel, 2026-12-07: "I still want
// the VSL to show the sections... just not having the ability to skip").
// VslFunnel shows them as a list with the one playing marked
// (components/funnel/VslSections): beside the video on a laptop, a bar under
// it on a phone. Nothing in it jumps, and they are not put on Mux's timeline,
// which a locked video hides.
//
// KEYED BY PLAYBACK ID, not by page, because the times belong to one cut:
// key a list by the id string itself, not by a page's constant, or swapping
// the constant moves the old times onto the new video.
//
// `at` is m:ss, the second the section starts. The first chapter must be
// 0:00, the rest in order; the check below throws on anything else. The
// titles describe the section; they don't promise results.

export interface VslChapter {
  /** m:ss, when the chapter starts. */
  at: string;
  title: string;
}

export const VSL_CHAPTERS: Record<string, VslChapter[]> = {
  // The training (21:08). The starts were read off its captions, where each
  // section opens with a "Next chapter" card or the line after "That's next."
  //
  // TITLES IN A CPA'S WORDS (Marcel, 2026-12-11: "optimize the chapter
  // titles that CPAs will follow"). His edit's titles were the marketer's
  // ("Creative Volume and Andromeda", "Your Message Is Your Targeting",
  // "What Your Funnel Should Teach"), which read like an ads course to a firm
  // owner. Each is now the problem the owner already has, or what the
  // section teaches, in the video's own terms (checked against the
  // transcript); none promises a result. Marcel's originals, in order: What
  // This Training Covers, The System That Got You Here, No Education, Too
  // Many Services, The Proposal-by-Email Problem, The Referral Death Loop,
  // Keep Referrals, Add Paid Ads, Your Message Is Your Targeting, Angles:
  // One Owner, Many Problems, Creative Volume and Andromeda, Educate Before
  // They Buy, What Your Funnel Should Teach, Education After the Booking,
  // Recap and Your Next Step.
  '22nOvkZM74Sj8n02PXYKX2qyvMEXHg8drKfhe6E4jBH4': [
    { at: '0:00', title: 'What You’ll Learn' },
    // "What got you to $1M rarely goes further": referrals and search, none
    // of it yours to turn up, and every step through the owner.
    { at: '1:20', title: 'Why Growth Stalls After $1M' },
    // The video's opening line: clients who "keep asking for free work".
    // Gap one (no education) and gap two (the long service menu).
    { at: '2:58', title: 'Why Clients Ask for Free Work' },
    // The emailed proposal: they pick the cheapest, haggle, or go quiet.
    { at: '4:28', title: 'Why Prospects Pick the Cheapest Option' },
    // The referral death loop: signed and lost cancel out; "busy isn't growth".
    { at: '6:16', title: 'Busy All Year, but Not Growing' },
    // Keep referrals, add Meta, and advertise only planning: a $15K fee
    // carries the ads, an $800 return can't.
    { at: '7:48', title: 'Why Ads Work for Planning, Not Returns' },
    // The ad's words do the targeting: speak to an owner paying 6-7 figures.
    { at: '9:19', title: 'How Ads Find Owners With Big Tax Bills' },
    // Angles: tax bill, rental, exit, a CPA who only files. Test each.
    { at: '11:10', title: 'One Owner, Four Reasons to Call' },
    // Andromeda and creative volume: 30 creatives a round, made without
    // the owner on camera every week.
    { at: '12:54', title: 'How Many Ads It Really Takes' },
    // The click goes to a training, not a contact form (the mattress).
    { at: '14:26', title: 'Teach Before They Ever Call' },
    // Cost segregation in plain English; "just pay" becomes "keep more legally".
    { at: '16:07', title: 'Explaining Planning in Plain English' },
    // The fee, timing, loyalty, "is it legal?": "questions [they] won't say
    // out loud", answered one a day before the call.
    { at: '17:56', title: 'Questions Owners Won’t Ask Out Loud' },
    { at: '19:47', title: 'Recap and Your Next Step' },
  ],
};

/** '1:23' → 83. */
export function chapterSeconds(at: string): number {
  const m = /^(\d+):([0-5]\d)$/.exec(at);
  if (!m) throw new Error(`VSL chapter time "${at}" is not m:ss`);
  return Number(m[1]) * 60 + Number(m[2]);
}

for (const [id, chapters] of Object.entries(VSL_CHAPTERS)) {
  chapters.forEach((c, i) => {
    const s = chapterSeconds(c.at);
    if (i === 0 && s !== 0) throw new Error(`VSL ${id}: the first chapter must start at 0:00`);
    if (i > 0 && s <= chapterSeconds(chapters[i - 1].at)) throw new Error(`VSL ${id}: chapter "${c.title}" is out of order`);
  });
}

/**
 * The VSL on the $97 offer page.
 *
 * Its own cut, not the funnel's — the VSLs sell a $10,000-a-month
 * engagement and this sells a five-page PDF. Separate ids also keep the two
 * videos' watch-time apart in Mux.
 *
 * PLAYBACK id. https://stream.mux.com/<id>.m3u8 returns 200 for a playback
 * id and 400 for an asset id; this one was checked that way.
 */
export const ADVISORY_OFFER_VIDEO_PLAYBACK_ID =
  'fzwKGAo5nQy32VYdY00iGMRugAzD7Y6URrf7KgndNcec';

export const ADVISORY_OFFER_VIDEO_TITLE = 'Book of Business Accelerator - Offer';

/** The gated route. Never link the file path itself. */
export const ADVISORY_DOWNLOAD_PATH = '/api/advisory-pricing/download';

// ── Paths ─────────────────────────────────────────────────────────────────
// None of these may be added to next.config.ts's redirects(). The retired
// funnel shipped a GHL delivery email whose access_url pointed at
// /roadmap/thank-you *after* that path had been 301'd to the opt-in form, so
// every buyer was sent to a signup page. Nothing checked the two against
// each other.

/**
 * The VSL, and the funnel's landing page. Public and indexable — it is the
 * ad destination. There is no opt-in in front of it any more; contact
 * details are collected inside the qualifier.
 */
// "The default funnel", for callers that want that rather than a specific
// angle: the /qualify redirect, the CAPI event_source_url fallbacks, the
// pricing page's buttons. These were the agency angle's paths until it was
// retired (2026-12-07); /agency now redirects, and nothing here may name a
// redirected path (see above), so they are the one VSL's.
export const ADVISORY_PATH = '/better-clients';

/**
 * The $297 page. No longer the main path — it is the downsell a firm lands on
 * after the qualifier says it is not a fit for the agency engagement.
 */
// BOBA = Book of Business Accelerator. Capitalised because that is how the
// path was specified; URLs are case-sensitive, so /boba is a 404 and the
// redirects in next.config.ts cover the old paths, not the lowercase one.
export const ADVISORY_OFFER_PATH = '/advisory-pricing/BOBA';
export const ADVISORY_THANK_YOU_PATH = '/advisory-pricing/BOBA-thank-you';
export const ADVISORY_QUALIFY_PATH = '/better-clients/qualify';

/**
 * The link in GHL's no-show and retargeting messages. Since 2026-11-23 it
 * only redirects to REBOOK_PATH (app/book), query string kept. It was the
 * qualified-firms-only calendar from 2026-11-16: the calendar for a browser
 * we recognised, the email they qualified with for anyone else.
 */
export const ADVISORY_BOOK_PATH = '/book';

/**
 * The VSL that the pages firms are retargeted to send them on to (Marcel,
 * 2026-11-23): /ai-avatars and each avatar's page ("See how the system
 * works"), /candor, /math and /book.
 *
 * BETTER CLIENTS, not Acquisition: these pages argue that a firm that looks
 * like every other firm gets priced like one (/ai-avatars), and they walk
 * through the economics of planning clients (/math, Candor). That is the
 * Better Clients argument. Acquisition argues referrals against a channel.
 */
export const RETARGET_VSL_PATH = '/better-clients';

/**
 * Where every booking button on those pages goes, the green "Rebook call"
 * at the top and the sticky bar at the bottom, and Candor's booking link:
 * straight to the VSL's #book section, the price with the calendar under
 * it, because booking now happens there with no qualifier in front of it.
 *
 * '#book' is BOOK_ANCHOR in components/VslFunnel, spelled out here so this
 * file stays free of client components.
 */
export const REBOOK_PATH = `${RETARGET_VSL_PATH}#book`;

/**
 * The `angle` each page appends to its CTA, and the only thing that carries
 * which belief converted into GoHighLevel.
 *
 * Four pages share one qualifier, so form_source, the CAPI content_name and
 * the GHL `source` field are identical across all of them. landing_page does
 * discriminate, but lib/lead-upsert writes attribution columns on INSERT
 * only — a returning lead keeps the landing_page from whichever page they
 * saw first, forever. This param does not have that problem.
 */
/**
 * Who the four VSLs speak to (Marcel, 2026-11-19): CPA firms doing $1M–$5M+
 * a year. The plus is his: "because we will help bigger firms", so a $10M
 * firm does not read itself out. Said in the hero, under every button and
 * in each page's link preview. TARGETING COPY, NOT A GATE: nobody is turned
 * away by it. Since 2026-11-20 it is what the whole site says
 * (AUDIENCE_REVENUE in lib/site, where the unpublished $750K floor is noted).
 */
export const VSL_AUDIENCE_REVENUE = AUDIENCE_REVENUE;

export const VSL_ANGLE_AGENCY = 'agency';
export const VSL_ANGLE_BETTER_CLIENTS = 'better-clients';
export const VSL_ANGLE_SYSTEMS = 'systems';
export const VSL_ANGLE_ACQUISITION = 'acquisition';

/**
 * The ROAS calculator comes with a booking from the Agency VSL, and only
 * that one (Marcel, 2026-11-29): its headline speaks to firms already
 * spending on ads, the people for whom knowing their numbers matters.
 *
 *   - Under "Book your Bottleneck Analysis" (VSL_CALL_NAME) on that page, a line says
 *     it is included (components/funnel/VslBooking).
 *   - After booking, /booking-confirmed-b?roas=1 shows a card that opens
 *     it. The redirect from the calendar adds the parameter, and so does
 *     the resume link in the GHL emails (lib/advisory-booking).
 *
 * /roas-calculator itself is public; "included" means we hand it to them.
 */
export const ROAS_CALCULATOR_PATH = '/roas-calculator';
export const ROAS_BONUS_PARAM = 'roas';
export function vslIncludesRoasCalculator(angle: string | null | undefined): boolean {
  return angle === VSL_ANGLE_AGENCY;
}

/**
 * ?angle=agency (or any of VSL_ANGLES): which VSL a booking came from, so
 * /educational-library opens on that VSL's questions (Marcel, 2026-11-30).
 * The calendar redirects and the GHL resume link put it on
 * /booking-confirmed-b, which passes it on in its link to the library.
 * Read with isVslAngle; anything else is ignored.
 */
export const ANGLE_PARAM = 'angle';

/** `/advisory-pricing/qualify?angle=systems` */
/**
 * Every angle, in the order they were built. Exported so route files,
 * robots.ts and the redirect table cannot disagree about which four exist.
 *
 * ONLY BETTER CLIENTS IS LIVE since 2026-12-07; the other three pages were
 * retired and their paths redirect to it (next.config.ts). They stay listed
 * because they outlive their pages: old resume links carry ?angle=agency,
 * contacts in GoHighLevel carry agencyVSL, and an angle that stops
 * validating would quietly drop those instead of reading them.
 */
export const VSL_ANGLES = [
  VSL_ANGLE_AGENCY,
  VSL_ANGLE_BETTER_CLIENTS,
  VSL_ANGLE_SYSTEMS,
  VSL_ANGLE_ACQUISITION,
] as const;

export type VslAngle = (typeof VSL_ANGLES)[number];

/** Narrows an untrusted string — a URL segment, a webhook field — to an angle. */
export function isVslAngle(value: string | null | undefined): value is VslAngle {
  return typeof value === 'string' && (VSL_ANGLES as readonly string[]).includes(value);
}

// ── Each angle owns its whole funnel ─────────────────────────────────────
//
// /acquisition -> /acquisition/qualify -> /acquisition/call
//                                      -> /acquisition/next-steps
//
// Until 4 November 2026 all four angles shared one funnel under
// /advisory-pricing/ and were told apart only by a ?angle= query param. The
// pages were always identical; what differed was reporting. Giving each
// angle its own path means the URL itself carries the attribution, so it
// survives in places a query string does not: analytics path reports, a
// shared link, a screenshot in an ad review.
//
// THE PAGES ARE STILL ONE IMPLEMENTATION. app/_funnel holds the three steps
// and the twelve route files are thin wrappers that pass their own angle.
// Four copies of a funnel is how four funnels drift; this is four doors
// into one.
//
// The old /advisory-pricing/* paths 301 to the agency angle — they are in
// already-sent email as resume links, so they cannot 404.

/** `/agency`, `/systems`, … the VSL itself. */
export function anglePath(angle: string): string {
  return `/${angle}`;
}

/** `/systems/qualify` — where that angle's VSL button points. */
export function qualifyPathForAngle(angle: string): string {
  return `/${angle}/qualify`;
}

/** `/systems/call` — the calendar, for a firm that cleared the bar. */
export function callPathForAngle(angle: string): string {
  return `/${angle}/call`;
}

/** `/systems/next-steps` — the terminus for a firm that did not. */
export function nextStepsPathForAngle(angle: string): string {
  return `/${angle}/next-steps`;
}

/**
 * Falls back to Better Clients, the one live VSL, for anything
 * unrecognised (the agency angle until it was retired, 2026-12-07).
 *
 * The angle reaching the API is untrusted: it arrives in a POST body that
 * anyone can shape. Routing a stranger's lead to `/<whatever they sent>/call`
 * would be an open redirect, so unknown values land on the live funnel
 * rather than being echoed back into a URL.
 */
export function safeAngle(value: string | null | undefined): VslAngle {
  return isVslAngle(value) ? value : VSL_ANGLE_BETTER_CLIENTS;
}

/**
 * The GoHighLevel tag naming which VSL a lead came through:
 *
 *   agencyVSL · better-clientsVSL · systemsVSL · acquisitionVSL
 *
 * These are the names the GHL workflows filter on (the Advisory Incomplete
 * flow branches on them). GHL stores tags lowercased, so they show up there
 * as agencyvsl, better-clientsvsl and so on — matching is unaffected.
 *
 * Applied at all three writes — the contact step, the finished qualifier
 * and the booking — so the tag is on the contact whichever of those a lead
 * stops at, and before each webhook fires.
 *
 * Only the four known angles produce a tag. The value arrives in a POST
 * body, and an unchecked string here would mint arbitrary CRM tags on demand.
 */
export function vslTag(angle: string | null | undefined): string | null {
  return isVslAngle(angle) ? `${angle}VSL` : null;
}

/**
 * Cleared the qualifier, having come in through one of the four VSLs.
 *
 * One tag for every angle, so a GHL flow can target all qualified VSL leads
 * without listing four tags — pair it with the angle's own tag when the
 * flow needs to know which one. Applied by the qualifier when the firm
 * clears the bar, and again at booking (a booking is only possible for a
 * qualified firm). Never applied to 'not a fit', nor to the Accelerator or
 * demo funnels, which send no angle.
 */
export const TAG_QUALIFIED_VSL = 'qualified-vsl';

export const ADVISORY_CALL_PATH = '/better-clients/call';
export const ADVISORY_NEXT_STEPS_PATH = '/better-clients/next-steps';

/** leads.form_source for anyone who completes this funnel's qualifier. */
export const ADVISORY_FORM_SOURCE = 'advisory-qualifier';

// ── GoHighLevel tags ──────────────────────────────────────────────────────
export const TAG_ADVISORY_OPT_IN = 'advisory opt-in';
export const TAG_ADVISORY_BUYER = 'advisory buyer';
export const TAG_ADVISORY_QUALIFIED = 'advisory qualified';
export const TAG_ADVISORY_NOT_A_FIT = 'advisory not a fit';

/**
 * Gave us their details and never answered the last question.
 *
 * The contact step is question five of six, and the qualifier only POSTs
 * once, at the end — so until the partial-capture route existed, someone
 * who typed their name, email and phone and then closed the tab produced
 * nothing at all. No row, no contact, no webhook. Five answers and a
 * phone number, lost.
 *
 * /api/advisory-pricing/partial now writes the row as soon as the contact
 * step is submitted and applies this tag. recordQualification removes it
 * when they finish, so the tag means exactly one thing: STILL unfinished.
 * Anything that nurtures on it must therefore trigger on the tag being
 * ADDED and branch on whether it is still present, not fire blind.
 */
export const TAG_ADVISORY_INCOMPLETE = 'advisory incomplete';

/**
 * Picked a time on the calendar.
 *
 * Added because the two tags that already fired on a booking are both
 * badly named for it. 'agency pitch' comes from FUNNEL_PATH_TAG and is
 * applied by the QUALIFIER — every firm that clears the bar has it,
 * booked or not, so a reminder flow keyed on it would text people who
 * have no call. 'advisory qualified' sounds like it means qualified but
 * is in fact only written at booking. Neither reads as "booked".
 *
 * This one says what it means, and it is what the appointment reminder
 * workflow triggers on. That workflow cannot use the Cal.com connector,
 * which has never picked up a booking from this event type.
 *
 * A TAG ALONE IS NOT ENOUGH FOR TIMED REMINDERS. It says they booked,
 * not when the call is, so "wait until 48 hours before" has nothing to
 * count back from. The booking time goes onto the contact as the
 * booking_start custom field in the same write — see ghl-sync.
 */
export const TAG_ADVISORY_BOOKED = 'advisory booked';

/**
 * Booked straight from a VSL's own calendar, with no qualifier in front of
 * it (Marcel, 2026-11-19). Applied with 'call booked' and 'advisory booked'
 * by app/api/cal/booking. Never with 'advisory qualified' or
 * 'qualified-vsl': these firms answered no qualifying questions.
 */
export const TAG_VSL_BOOKING = 'vsl booking';

/**
 * They cancelled their call in Cal (Marcel, 2026-11-19). Applied by
 * app/api/cal/booking on Booking cancelled, which takes 'advisory booked'
 * and 'call booked' off in the same write. GoHighLevel's workflow on this
 * tag removes them from the reminder workflows: those count down to the
 * call's time on the contact and know nothing of Cal. Any booking after it
 * takes this tag off again (lib/advisory-booking).
 */
export const TAG_BOOKING_CANCELLED = 'booking cancelled';

/** leads.form_source for a firm whose first contact was a VSL booking. */
export const VSL_BOOKING_FORM_SOURCE = 'vsl-booking';

// ── The headline math, straight from page 3 of the PDF ────────────────────
// 20 top clients × a 20% close rate × the average engagement = $60,000.
// Derived rather than hard-coded so the site and the PDF cannot drift.
// The close rate is an ASSUMPTION and the copy must say so — it is a worked
// example, not a promise.

/** How many clients the PDF's step one tells them to pull. */
export const ACCELERATOR_TOP_N = 20;

/** The close rate the PDF's worked example assumes. */
export const ACCELERATOR_CLOSE_RATE = 0.2;

/** $60,000. */
export const ACCELERATOR_TARGET =
  ACCELERATOR_TOP_N * ACCELERATOR_CLOSE_RATE * AGENCY_ENGAGEMENT_LOW;

/** The PDF's honest lower band: the same four clients at $7K–$12K each. */
export const ACCELERATOR_LOW_FEE = 7_000;
export const ACCELERATOR_HIGH_FEE = 12_000;

/** Refund window promised on /next-steps. Keep in sync with the terms page. */
export const ADVISORY_REFUND_DAYS = 30;

/** getSiteUrl lives in lib/site.ts; re-exported for the webhook's convenience. */
export { getSiteUrl } from './site';
