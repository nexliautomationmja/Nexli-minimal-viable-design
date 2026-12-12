// ---------------------------------------------------------------------------
// THE ROAS FUNNEL (Marcel, 2026-12-11; reshaped 2026-12-12): a lead magnet
// for the agency angle, for CPA firms ALREADY spending on Meta. The magnet
// is the ROAS calculator (/roas-calculator, the full workbook).
//
//   ad -> /roas           three questions, one per screen:
//                         Meta ad spend -> annual revenue -> name and email
//      -> a firm that fits: /roas/watch?sent=1. A bar says the calculator
//                         is on its way by email ("give it a couple
//                         minutes"); GHL sends it, on the tag 'roas funnel
//                         qualified'. Daniela's agency video, then "See If
//                         Your Firm Qualifies" -> the value stack and the
//                         investment question -> the Bottleneck Analysis
//                         calendar -> the library
//      -> anyone else:    straight into the calculator, instant access
//
// Marcel, 2026-12-12: "Ad spend step > revenue step > contact details then
// they get taken to the VSL page if they qualify revenue wise, honestly if
// they are spending 5k a month let them through, anything less than that
// absolutely not ... if they don't qualify they should get instant access."
// The page no longer works out their numbers itself (the leads, clients and
// fee step and the results screen came out the same day).
//
// SEPARATE FROM BETTER CLIENTS. Nothing here changes /better-clients, its
// page, its events or its calendar flow. /roas-calculator stays as it is.
//
// WHO QUALIFIES. At least $5,000 a month on Meta (MIN_AD_SPEND, the offer's
// own minimum ad budget) AND not under the site's unpublished $750K
// revenue floor (lib/revenue-floor), the rule HighIntentLead uses. Neither
// number is said to anyone who doesn't make it: they get the calculator.
//
// META. Lead fires once, for a qualified finish only, so a campaign
// optimised on it learns from firms that fit, not from everyone who likes a
// calculator. A booking from /roas/watch then sends Schedule but no second
// Lead (VslBooking's leadOnBooking, the Cal webhook's skip_lead).
// ---------------------------------------------------------------------------
import { revenueBelowFloor } from '@/lib/revenue-floor';

export const ROAS_FUNNEL_PATH = '/roas';
export const ROAS_FUNNEL_WATCH_PATH = '/roas/watch';
/**
 * Where a firm that fits lands: the video, with the "on its way to your
 * email" bar. A query string, not browser storage, so the server draws the
 * bar and nothing moves when the page loads.
 */
export const ROAS_FUNNEL_SENT_PARAM = 'sent';
export const ROAS_FUNNEL_WATCH_SENT_PATH = `${ROAS_FUNNEL_WATCH_PATH}?${ROAS_FUNNEL_SENT_PARAM}=1`;

/** The leads row's form_source, the GHL source and the Lead content_name. */
export const ROAS_FUNNEL_FORM_SOURCE = 'roas-funnel';
export const ROAS_FUNNEL_CONTENT_NAME = 'ROAS Funnel';

/**
 * The agency video for firms already spending on Meta (Marcel, 2026-12-11).
 * Daniela, 5:41, landscape. It opens "Your CPA firm already spends $10,000 a
 * month on Meta" and says the price. (Since 12-12 the funnel takes $5,000 a
 * month and up, so some who watch spend less than the $10,000 she opens on.)
 *
 * RE-CUT BEFORE ADS RUN: at 3:47 it says "plus 10% performance pay on top
 * of the monthly fee". The $10,000 is CREDITED against the 10%, never added
 * on top (lib/agency-offer). Swap the id here when the new cut is up.
 */
export const ROAS_FUNNEL_VSL_PLAYBACK_ID = 'HAZZBs300PeSh8XQOYHnLfTJhBiUVXLa7JzsP9b02H9wk';
export const ROAS_FUNNEL_VSL_TITLE = 'Daniela - Agency, already spending on Meta (Dec 11)';
export const ROAS_FUNNEL_VSL_SECONDS = 341;
/** "ALREADY SPENDS 10,000" in her captions, and she is smiling. */
export const ROAS_FUNNEL_VSL_POSTER_TIME = 2;

// ── Ad spend ──────────────────────────────────────────────────────────────

/**
 * The lowest monthly Meta spend this funnel takes: $5,000 (Marcel,
 * 2026-12-12, "if they are spending 5k a month let them through, anything
 * less than that absolutely not"). It was $9,000 on 12-11. The same as the
 * offer's minimum ad budget (AGENCY_MIN_AD_BUDGET) today, but written out:
 * the band labels below say $5K, so moving it means relabelling them.
 */
export const MIN_AD_SPEND = 5_000;

export type SpendBandId = 'under-5k' | '5k-9k' | '9k-12k' | '12k-15k' | '15k-plus';

export interface SpendBand {
  id: SpendBandId;
  label: string;
}

/**
 * Marcel's answers from 12-11 with the floor moved to $5K: "Under $5K" is
 * the one that doesn't go on. "$15K+" is the only one that asks a
 * follow-up, how much exactly. The ids end up in a GHL tag ("meta spend
 * 9k-12k"), so a renamed id is a new tag.
 */
export const SPEND_BANDS: SpendBand[] = [
  { id: 'under-5k', label: 'Under $5K' },
  { id: '5k-9k', label: '$5K–$9K' },
  { id: '9k-12k', label: '$9K–$12K' },
  { id: '12k-15k', label: '$12K–$15K' },
  { id: '15k-plus', label: '$15K+' },
];

export const OVER_15K_MIN = 15_000;

export function isSpendBand(v: unknown): v is SpendBandId {
  return SPEND_BANDS.some((b) => b.id === v);
}

export function spendBand(id: SpendBandId): SpendBand {
  return SPEND_BANDS.find((b) => b.id === id)!;
}

/** "$9K–$12K a month", or "$18,000 a month" for an exact answer. */
export function spendLabel(id: SpendBandId, exact: number | null): string {
  if (id === '15k-plus' && exact) return `$${Math.round(exact).toLocaleString('en-US')} a month`;
  return `${spendBand(id).label} a month`;
}

// ── Revenue ───────────────────────────────────────────────────────────────

/**
 * The Bottleneck Analysis's own revenue answers, word for word as Cal asks
 * them (lib/cal-webhook), so the two never disagree about a firm.
 */
export const REVENUE_BANDS = ['Under $750K', '$750K–$1M', '$1M–$5M', '$5M+'] as const;
export type RevenueBand = (typeof REVENUE_BANDS)[number];

export function isRevenueBand(v: unknown): v is RevenueBand {
  return (REVENUE_BANDS as readonly unknown[]).includes(v);
}

/**
 * Their revenue answer as Cal's `annual-revenue` option, which spells the
 * ranges with a hyphen ("$1M-$5M"), so the booking form opens with it filled
 * in and they aren't asked twice. Checked against the event's form
 * 2026-12-12: the en dash version is not taken.
 */
export const CAL_REVENUE_FIELD = 'annual-revenue';
export function calRevenueAnswer(r: RevenueBand): string {
  return r.replace('–', '-');
}

// ── Who goes on to the video ──────────────────────────────────────────────

export type NotAFitReason = 'ad-spend' | 'revenue';

export function notAFitReason(spend: SpendBandId, revenue: RevenueBand): NotAFitReason | null {
  if (spend === 'under-5k') return 'ad-spend';
  if (revenueBelowFloor(revenue)) return 'revenue';
  return null;
}

/** Whole, non-negative, capped: what any number from the browser goes through. */
export function cleanCount(v: unknown, max: number): number {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/[^0-9.]/g, '')) : NaN;
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.round(n), max);
}

/** The most the $15K+ follow-up takes. */
export const MAX_AD_SPEND = 10_000_000;

// ── Handed from /roas to /roas/watch ──────────────────────────────────────

/**
 * What the calculator leaves in this browser for the video page: the name
 * and email prefill the calendar, and the answers ride on the booking as Cal
 * metadata. Nothing here is trusted for anything but convenience.
 */
export const HANDOFF_KEY = 'nexli-roas-funnel:v1';

export interface Handoff {
  firstName: string;
  email: string;
  spendBand: SpendBandId;
  spendExact: number | null;
  revenue: RevenueBand;
  qualified: boolean;
  /** The investment question on /roas/watch, once answered. */
  investment?: InvestmentAnswer;
}

export type InvestmentAnswer = 'yes' | 'partners' | 'not-now';

export function readHandoff(): Handoff | null {
  try {
    const raw = window.localStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    const h = JSON.parse(raw) as Partial<Handoff>;
    if (!h || typeof h !== 'object' || !isSpendBand(h.spendBand) || !isRevenueBand(h.revenue)) return null;
    return {
      firstName: typeof h.firstName === 'string' ? h.firstName.slice(0, 100) : '',
      email: typeof h.email === 'string' ? h.email.slice(0, 200) : '',
      spendBand: h.spendBand,
      spendExact: typeof h.spendExact === 'number' ? h.spendExact : null,
      revenue: h.revenue,
      qualified: h.qualified === true,
      investment: h.investment === 'yes' || h.investment === 'partners' || h.investment === 'not-now' ? h.investment : undefined,
    };
  } catch {
    return null;
  }
}

export function writeHandoff(h: Handoff): void {
  try {
    window.localStorage.setItem(HANDOFF_KEY, JSON.stringify(h));
  } catch {
    /* private mode: the pages work without it */
  }
}
