// ---------------------------------------------------------------------------
// /educational-library — the feed a booked firm owner binges before the call.
//
// THE GOAL (Marcel, 2026-11-30): between booking and the call, the prospect
// sees everything we would otherwise say on the call, so they arrive having
// already decided. The call is for when to start, not whether. "Any
// salesperson plugged into this system just becomes a cashier."
//
// THE SHAPE: an Instagram-style feed. Every post has a TOPIC, one per
// question a firm owner asks before buying: what this is → how it works →
// no filming → what's built → the numbers → the price → trust → the call.
// The story circles are STORIES, just four (Marcel, 2026-12-01): Start
// here, The price, The AI avatars, What you get. Tapping one plays its
// videos as Instagram-style Stories (components/library/StoryViewer).
//
// THE TOP IS THE SAME FOR EVERYONE (FEED_LEAD, 2026-12-01): the welcome
// (first on the page, above the circles), the ad-spend scenarios (best
// case, average and below average at the budget they pick; second since
// 2026-12-06), the price carousel with its link to the full pricing on
// /booking-confirmed-b, the system carousel (What you get), the ads
// carousel (four AI avatars' ads, then Jasmine's), "Cold ads don't work
// unless you do this", then the avatars. The price came off the VSLs on
// 2026-12-01.
//
// AFTER THE TOP, THE ORDER IS SET BY THE PROSPECT'S QUESTIONS (Marcel, 2026-11-30). Each
// VSL leaves a firm owner with different questions, so the feed opens on
// the questions of the VSL they booked from (?angle=, carried from the
// booking), then the questions every buyer has (QUESTION_GROUPS 'shared'),
// then the other VSLs' questions, then everything else. Since Marcel's
// question reels (2026-11-30), the list holds only questions something in
// the feed answers: a reel of Daniela's made for the question, or existing
// posts. The ones nothing answered were dropped. components/library/order.ts
// lays the feed out.
//
// DATA ONLY. No React. components/library/* draws it.
//
// EVERY FIGURE IS READ FROM ITS SOURCE, never typed: lib/agency-offer for
// the price and the claims, lib/see-the-math for the scenarios, lib/roas-calc
// for the calculator, lib/booking-faq for the answers Daniela gives on the
// booking page. Change a number there and this feed moves with it.
//
// THE RULES THE COPY FOLLOWS (the same as the booked-nurture emails):
//   - no guarantees and no lead counts; calculator outputs are benchmark
//     inputs, not a forecast; examples are labelled as examples
//   - $15,000 is the FLOOR of $15,000–$55,000, never an average
//   - never "10% of revenue" or "of every sale" (PERFORMANCE_PLAIN)
//   - no prepay: this is a pre-call page, like /booking-confirmed-b
//   - the build "7 to 14 days" (it was "about 21" until 2026-12-11); creative
//     refreshed "typically every 7 to 14 days"
//   - the firm keeps everything but the ad creative, once the six months
//     are paid (the 2026-12-09 letter); Marcel runs the account
//   - avatars are AI-generated and CAST by Nexli, never chosen from a menu
//   - Daniela is named as AI wherever she speaks for us
//
// VIDEOS are Mux PLAYBACK ids, each checked against stream.mux.com before
// wiring. Durations were read from each asset's storyboard.json.
//
// VERTICAL ONLY (Marcel, 2026-11-30). Every video is a 9:16 reel: the
// creatives, Daniela's clips, the avatar intros. No VSLs and no thank-you or
// booking-page videos: those are 16:9 and live on their own pages. The
// VideoMedia type has no landscape option, so one can't slip in.
//
// ADDING A CREATIVE (Marcel will add more): upload the vertical video to
// Mux, check its PLAYBACK id (https://stream.mux.com/<id>.m3u8 returns 200),
// read its length from https://image.mux.com/<id>/storyboard.json, then add
// a post with reel() in the topic it argues. A creative that also belongs in
// the booking page's ad lab goes in lib/ad-creatives first; adReel() reads it
// from there by id.
//
// ADDING A POST: add it to POSTS in its topic's block. If it answers one of
// Marcel's questions, add its id to that question's `answers` in QUESTIONS.
//
// ADDING A VIDEO FOR A QUESTION:
//   1. Add the post with reel() in the topic it fits (QUESTION_REELS holds
//      the playback ids of the ones made for a question).
//   2. Put its id FIRST in the question's `answers`. The first post is the
//      essential one: seeing it ticks the question on the call-prep list.
//      A new question goes in QUESTIONS with its reel first; it shows in the
//      feed, under its VSL's group, and joins the checklist of everyone who
//      booked from that VSL. A question with no posts stays hidden.
// ---------------------------------------------------------------------------

import {
  AGENCY_ENGAGEMENT_HIGH,
  AGENCY_ENGAGEMENT_LOW,
  AGENCY_FIRM_SPOTS,
  AGENCY_INCLUDED,
  AGENCY_LAUNCH_DAYS_MAX,
  AGENCY_LAUNCH_OUTSIDE,
  AGENCY_LAUNCH_WINDOW,
  AGENCY_MIN_AD_BUDGET,
  AGENCY_PERFORMANCE_PERCENT,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RETAINER_TERM_MONTHS,
  BIG_MONTH,
  PERFORMANCE_PLAIN,
  PERFORMANCE_SIMPLE_RULE,
  PERFORMANCE_THRESHOLD,
  PERFORMANCE_YOURS,
  QUIET_MONTH,
  RENEWAL_TERMS,
  usd,
  AGENCY_FINAL_PAYMENT_ORDINAL,
  AGENCY_RENEWAL_NOTICE_DAYS,
} from '@/lib/agency-offer';
import { ROAS_CALCULATOR_PATH } from '@/lib/advisory-config';
import {
  DEMO_FIRM_NAME,
  DEMO_FIRM_SITE_PATH,
  VSL_CALL_MINUTES,
  VSL_CALL_NAME,
} from '@/lib/demo-config';
import { AI_AVATARS, DANIELA_PAGE_VIDEO, avatarBySlug } from '@/lib/ai-avatars';
import { CANDOR_OBJECTIONS, type CandorClip } from '@/lib/candor-objections';
import { INTRO_CHAPTERS, INTRO_PLAYBACK_ID } from '@/lib/candor-intro';
import { AD_CREATIVES } from '@/lib/ad-creatives';
import { BOOKING_B_FAQ } from '@/lib/booking-faq';
import { AD_SPEND, MONTHLY_TOTAL, PLAN_FEE, SCENARIOS, chain, times } from '@/lib/see-the-math';
import { BENCHMARKS, DEFAULTS, breakEvenSales, run, runScenario, type ScenarioKey } from '@/lib/roas-calc';

// ── Types ──────────────────────────────────────────────────────────────────

export type TopicId = 'start' | 'system' | 'avatars' | 'build' | 'numbers' | 'price' | 'trust' | 'call';

export interface LibraryTopic {
  id: TopicId;
  /** Under the story circle. Short: it sits under a 64px circle on a phone. */
  label: string;
  /** The question the topic answers, in the firm owner's voice. */
  question: string;
}

/**
 * One story circle (Marcel, 2026-12-01: "only the main top four things
 * they would like to know"). A story is a run of videos, not a topic: two
 * topics can share a circle, and a circle can lead with posts from other
 * topics.
 */
export interface LibraryStory {
  /** ?story= while it plays, and the key of its circle. */
  id: string;
  /** Under the circle. Short: it sits under a 64px circle on a phone. */
  label: string;
  /**
   * The post whose video plays, small and looping, in the circle (Marcel,
   * 2026-11-30: "an actual video rather than a photo"). It must be one of
   * the story's videos.
   */
  preview: string;
  /** These posts first, whole (a carousel's cards too), in this order, from any topic. */
  lead?: string[];
  /** Then the video posts of these topics, in feed order. */
  topics: TopicId[];
}

export type LibraryAuthor =
  | { kind: 'nexli' }
  | { kind: 'daniela' }
  | { kind: 'marcel' };

/**
 * A vertical video: every video in the library is 9:16 (Marcel, 2026-11-30:
 * "vertical style content only"). There is deliberately no landscape option,
 * so a VSL or the booking page's welcome video cannot be added by mistake.
 */
export interface VideoMedia {
  kind: 'video';
  playbackId: string;
  /** Mux Data's video_title. The same asset keeps the title it has elsewhere. */
  title: string;
  /** The second Mux takes the poster from. Always set: unset is mid-asset. */
  posterTime: number;
  /** Our own still instead of Mux's frame (an avatar's portrait.webp). */
  poster?: string;
  /** A chapter of a longer clip: where it starts and ends, in seconds. */
  start?: number;
  end?: number;
  /** Length of what plays, in seconds (end − start for a chapter). */
  seconds: number;
}

export interface ImageMedia {
  kind: 'image';
  src: string;
  alt: string;
  /** width ÷ height of the file, so the frame reserves its space. */
  ratio: number;
}

/**
 * A designed 4:5 card, the way Nexli's own posts look: a kicker, a title
 * and one of a body, a list or a worked sum. In a title, *starred words*
 * render in the brand gradient.
 */
export interface TextCard {
  kind: 'text';
  kicker?: string;
  title: string;
  body?: string;
  list?: string[];
  /** A worked sum, top to bottom; the last row is the answer. */
  sum?: { label: string; value: string }[];
  /** The glow behind it: blue by default, green for good news, warm for a problem. */
  tone?: 'blue' | 'green' | 'warm';
}

/** A screenshot shown inside a phone or a browser, on a 4:5 card with a title. */
export interface ShowcaseCard {
  kind: 'showcase';
  kicker: string;
  title: string;
  device: 'phone' | 'browser';
  image: ImageMedia;
  /** In a carousel, this slide's own link bar (it replaces the post's while the slide shows). */
  cta?: { label: string; href: string };
}

/** One of the ROAS calculator's three columns: best, average, worst (shown as "Below average"). */
export type ScenarioCase = ScenarioKey;

/** One case at one budget, from lib/roas-calc runScenario, rounded the way the calculator shows it. */
export interface ScenarioOutcome {
  calls: number;
  /** Booked calls that happen. */
  held: number;
  /** ROUND(sales): what revenue is built on. */
  clients: number;
  revenue: number;
  roas: number;
}

/**
 * A card of the ad-spend scenarios carousel (Marcel, 2026-12-06), drawn by
 * components/library/ScenarioCards. Every card carries the whole table, so
 * the budget picked on one card moves all of them: `view` only says which
 * card this is.
 */
export interface ScenarioCard {
  kind: 'scenarios';
  view: 'cover' | ScenarioCase | 'ramp' | 'compare' | 'assumptions';
  /** One new client's fee. */
  price: number;
  /** How long dialing in the messaging typically takes, for the ramp card. */
  testingDays: number;
  /** The budget the cards open on; one of `runs`. */
  start: number;
  /** One per monthly budget the picker offers, lowest first. */
  runs: { spend: number; cases: Record<ScenarioCase, ScenarioOutcome> }[];
  /** The calculator's inputs per case, for the assumptions card. Rates as the sheet stores them: 70 is 70%. */
  inputs: Record<ScenarioCase, { cpbc: number; show: number; close: number }>;
}

export type Slide = VideoMedia | TextCard | ShowcaseCard | ImageMedia | ScenarioCard;

export interface CarouselMedia {
  kind: 'carousel';
  slides: Slide[];
}

export type PostMedia = Slide | CarouselMedia;

export interface LibraryPost {
  /** Stable: it keys the viewer's seen/liked/saved state and the #p-<id> link. */
  id: string;
  topic: TopicId;
  author: LibraryAuthor;
  media: PostMedia;
  /** IG-style: the first line is the hook. Paragraphs split on a blank line. */
  caption: string;
  /** The objection this post answers, in their voice. Shown under the caption. */
  answers?: string;
  /** The link bar under the media, the way a sponsored post carries one. */
  cta?: { label: string; href: string };
  /**
   * A carousel only: the slide a ?play= link opens on, when it isn't the
   * first video. The booked objection emails link with ?play=, and an email
   * written about one video of a carousel should open on that video.
   */
  playSlide?: number;
}

/**
 * Who a group of questions belongs to: the prospects of one VSL (the ids
 * are VSL_ANGLES values from lib/advisory-config), or every buyer. The
 * Systems VSL has no group of its own; its prospects get 'shared' first.
 */
export type QuestionGroupId = 'agency' | 'acquisition' | 'better-clients' | 'shared';

export interface QuestionGroup {
  id: QuestionGroupId;
  /** The decision these questions add up to, in the prospect's voice (Marcel's words). */
  decision: string;
  /** Under the decision, so the reader sees whose questions these are. */
  who: string;
}

export interface LibraryQuestion {
  /** Stable: it keys the #q-<id> link. */
  id: string;
  group: QuestionGroupId;
  /** Marcel's question, word for word. */
  text: string;
  /**
   * Post ids that answer it, best first. The FIRST is the essential one:
   * seeing it ticks the question. Empty means it needs a video, and the
   * question stays hidden until it has one.
   */
  answers: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

/** A clip from lib/candor-objections or a chapter of Daniela's intro, as a reel. */
function clip(c: CandorClip, end?: number): VideoMedia {
  const start = c.startTime ?? 0;
  const len = c.muxPlaybackId === INTRO_PLAYBACK_ID ? (end ?? INTRO_SECONDS) - start : CLIP_SECONDS[c.id] ?? 30;
  return {
    kind: 'video',
    playbackId: c.muxPlaybackId,
    // Candor's own title for the clip, so Mux Data keeps one asset's numbers together.
    title: `Candor — ${c.id}`,
    posterTime: c.posterTime,
    start: start || undefined,
    end,
    seconds: Math.round(len),
  };
}

/** Lengths read from each asset's storyboard.json (2026-11-30). */
const INTRO_SECONDS = 142.5;
const CLIP_SECONDS: Record<string, number> = { burned: 21.1, referrals: 26.7, january: 27, diy: 21.2, capacity: 21 };

function objection(id: string): CandorClip {
  const o = CANDOR_OBJECTIONS.find((x) => x.id === id);
  if (!o) throw new Error(`education-library: no Candor objection "${id}"`);
  return o;
}
function chapter(id: string): { clip: CandorClip; end?: number } {
  const i = INTRO_CHAPTERS.findIndex((x) => x.id === id);
  if (i < 0) throw new Error(`education-library: no intro chapter "${id}"`);
  // A chapter runs to the next one's start; the last runs to the end.
  return { clip: INTRO_CHAPTERS[i], end: INTRO_CHAPTERS[i + 1]?.startTime };
}
/** A booking-page answer, by the start of its question, so this feed says what the page says. */
function faq(startsWith: string): string {
  const f = BOOKING_B_FAQ.find((x) => x.question.startsWith(startsWith));
  if (!f) throw new Error(`education-library: no booking FAQ starting "${startsWith}"`);
  return f.answer;
}
function adCreative(id: string) {
  const a = AD_CREATIVES.find((x) => x.id === id);
  if (!a) throw new Error(`education-library: no ad creative "${id}"`);
  return a;
}

/**
 * A vertical video from Mux, as a reel. The one way to add a creative that
 * isn't in lib/ad-creatives: reel('<playback id>', 'Ad creative — <angle>', 45).
 * The title is Mux Data's video_title; reuse the asset's title from any
 * other page that plays it, so its numbers stay together.
 */
export function reel(playbackId: string, title: string, seconds: number, posterTime = 0): VideoMedia {
  return { kind: 'video', playbackId, title, posterTime, seconds: Math.round(seconds) };
}

/** A video creative from lib/ad-creatives (the booking page's ad lab), as a reel. */
function adReel(id: string, seconds: number): VideoMedia {
  const a = adCreative(id);
  if (!a.muxPlaybackId) throw new Error(`education-library: ad creative "${id}" has no Mux video`);
  return reel(a.muxPlaybackId, `Ad creative — ${a.angle}`, seconds);
}

// ── The numbers the posts quote ────────────────────────────────────────────

/** The calculator at its CPA defaults, B2C: the same figures as email 1. */
const ROAS = (() => {
  const d = DEFAULTS.b2c;
  const { spend, results } = run(d);
  const avg = results.average;
  return {
    daily: d.daily,
    spend,
    price: d.price,
    calls: Math.round(avg.calls),
    clients: avg.salesRounded,
    revenue: avg.revenue,
    roas: avg.roas.toFixed(1),
    breakEven: breakEvenSales(spend, d.price),
  };
})();

/** /math's three scenarios, from $5,000 a month in ads. */
const MATH = SCENARIOS.map((s) => ({ s, c: chain(s) }));

/** The VSL call-funnel ranges for high-income earners, best to worst. */
const VSL_B2C = BENCHMARKS.b2c.find((b) => b.id === 'vsl')!.grid;

/**
 * THE AD-SPEND SCENARIOS (Marcel, 2026-12-06: "the best case, average,
 * and below-average results according to the numbers. Show the ad spend
 * ... the average offer price for tax planning. Let's put it at $30,000").
 * The ROAS calculator's own math (runScenario) on its VSL call-funnel
 * benchmarks for high-income earners (VSL_B2C, the calculator's defaults),
 * with each new client a $30,000 planning engagement, at three monthly
 * budgets from the $5,000 minimum. The prospect picks the budget on the
 * cards ("so they see exactly how it would look ... it also influences
 * them to potentially spend more on ads"). The calculator's worst case is
 * shown as "Below average", Marcel's word.
 *
 * $30,000 sits inside $15,000–$55,000 and the copy calls it the example
 * engagement, never a promise. Ad spend only, like the calculator: the fee
 * is the price carousel, right after it.
 */
const SCENARIO_PRICE = 30_000;
const SCENARIO_SPENDS = [AGENCY_MIN_AD_BUDGET, 10_000, 15_000];
/** It opens on $10,000, the middle of the three (Marcel can move it). */
const SCENARIO_START = 10_000;
const SCENARIO_CASES: ScenarioCase[] = ['best', 'average', 'worst'];
/**
 * THE FIRST 90 DAYS (Marcel, 2026-12-06): "typically ... three months of
 * testing to dial in messaging angles, and it's different per business,
 * per ad account. It's like doing your first real estate deal ... you
 * have to be okay with the first 90 days ... once it's dialed in that's
 * when you could see the better scenario numbers." Its own card (the
 * ramp), a tag on each case card (below average "While testing", the
 * others "Once dialed in") and a paragraph in the caption. "Typically",
 * never a promise.
 */
const SCENARIO_TESTING_DAYS = 90;
const SCENARIO_DATA: Omit<ScenarioCard, 'view'> = {
  kind: 'scenarios',
  price: SCENARIO_PRICE,
  testingDays: SCENARIO_TESTING_DAYS,
  start: SCENARIO_START,
  runs: SCENARIO_SPENDS.map((spend) => ({
    spend,
    cases: Object.fromEntries(
      SCENARIO_CASES.map((k) => {
        const r = runScenario(spend, SCENARIO_PRICE, VSL_B2C[k]);
        return [k, { calls: Math.round(r.calls), held: Math.round(r.showed), clients: r.salesRounded, revenue: r.revenue, roas: r.roas }];
      }),
    ) as Record<ScenarioCase, ScenarioOutcome>,
  })),
  inputs: Object.fromEntries(SCENARIO_CASES.map((k) => [k, { cpbc: VSL_B2C[k].cpbc, show: VSL_B2C[k].show, close: VSL_B2C[k].close }])) as ScenarioCard['inputs'],
};
if (!SCENARIO_SPENDS.includes(SCENARIO_START)) throw new Error('education-library: the scenarios open on a budget the picker does not offer');
const usdShort = (n: number) => `$${Math.round(n / 1000)}K`;

const DANIELA_CHAPTERS = {
  system: chapter('intro-system'),
  creative: chapter('intro-creative'),
  meta: chapter('intro-meta'),
  math: chapter('intro-math'),
  risk: chapter('intro-risk'),
};

const FEATURED_AVATARS = ['abbey', 'jasmine', 'donna', 'sofia']
  .map((slug) => avatarBySlug(slug))
  .filter((a): a is NonNullable<typeof a> => !!a?.playbackId);

/** Lengths of the featured avatars' intros, read from storyboard.json. */
const AVATAR_SECONDS: Record<string, number> = { abbey: 6.8, jasmine: 6.1, donna: 7.8, sofia: 6.2 };

/**
 * Daniela's question reels (Marcel, 2026-11-30): one vertical video per
 * prospect question, each the essential answer to it in QUESTIONS. Playback
 * ids checked against stream.mux.com; lengths from storyboard.json. The
 * captions below were written from each reel's own words.
 *
 * POSTER 0.3 s: the reel's headline is up and Daniela's eyes are open, like
 * an Instagram cover. Frame 0 has no headline and caught her mid-blink in
 * two of them.
 */
const REEL_POSTER = 0.3;
const QUESTION_REELS = {
  leadsNotEngagements: reel('HTtV2BA00yO9I2ILVqQUOijraGoPbF4NkpHX8nGT01SfU', 'Library — leads, not engagements', 46.1, REEL_POSTER),
  painNotCallout: reel('ikkiZXuukHUvALfimQRDyAXFzsJtglP8DxWxrYxau3M', 'Library — pain, not callouts', 44.1, REEL_POSTER),
  whoDoesWhat: reel('8U1nWDE3kE6NFLMD8UyNPu02NLlc5B00QJzNcT58NH5eY', 'Library — your team’s only job', 51.2, REEL_POSTER),
  warmAsReferrals: reel('pQLcmT026fdnvpJgT00ugkVjcQ7gcWOVS4thR01SFtVHIo', 'Library — warm as referrals', 65.6, REEL_POSTER),
  hireFromAnAd: reel('Wf9JACXm91bTQUzz8JamLnPh917oAwLh9Np8ilOzggw', 'Library — hired from an ad', 43.6, REEL_POSTER),
  showUp: reel('Uar1IRd1dZqbQwG4PoTpl5901V025ESOLlGX65e4TvMe00', 'Library — getting them to show up', 66.3, REEL_POSTER),
  rightClients: reel('DfPMfKweExDLvYyd00TYpInpvJM6Ew02vdbxt016YJvYYQ', 'Library — the right clients', 45.1, REEL_POSTER),
  // Added 2026-11-30. Its on-screen headline asks "How do I know you guys
  // will actually deliver??", but what it says answers the 'downside'
  // question: what happens if the ads don't work, and the commitment.
  ifItDisappoints: reel('qxrjZr1u78fwqJ004lr7sJ0036zkfV6p4CrC01JZgPW8Rg', 'Library — if results disappoint', 124.8, REEL_POSTER),
  // Marcel's re-cut (2026-11-30). The first cut (nriQHTsxiUuZok00muPdRwheDd1TM5JiQaRnvawQS7ko)
  // said the 10% came "on top of" the $10,000; this one says the $10,000
  // is credited against it (about 1:34). Don't swap the first cut back in.
  willYouDeliver: reel('MqeeWg3j01E6fS5YkBT01YwrLgXboaAsZmDrNu2Hj3Kkg', 'Library — burned, will you deliver', 114.1, REEL_POSTER),
  // The welcome, the first thing on the page now that every booking lands
  // here. Marcel's own since 2026-12-10, on screen "BEFORE YOUR BOTTLENECK
  // CALL": what the call is for, then "below" the ad-spend breakdown and
  // the pricing, which is FEED_LEAD's order. It replaced Daniela's
  // (cMrM902jpn4cfaoTwRr6bzjHlOJ00m00602j00yHz4yHyAWo, 2026-12-01), which
  // said "a 45-minute call". Frame 0 is a motion blur, so the poster is 1 s.
  welcome: reel('Rqb01901FkJlozc7tMMYDt9bV4ed2mNZmYKAidv2xqYvI', 'Library — welcome (Marcel)', 90.2, 1),
  // Marcel, 2026-12-02: "Should I wait for tax season". On screen: "Should I
  // wait until tax season to invest?" Daniela, tough love: waiting for the
  // tax-season cash is why the firm is stuck; it gets built when you stop
  // waiting. No prices or numbers in it.
  waitForTaxSeason: reel('amsfi64KsPoch3AIiTgHa3IobwphYCdoUCv1QF00AQqE', 'Library — wait for tax season', 38.4, REEL_POSTER),
};

// ── Topics: what each post is about, in the order a sale answers them ────
//
// A post's topic is the label in its header, and tapping it shows that
// topic's posts. The story circles are STORIES, below the posts.

export const TOPICS: LibraryTopic[] = [
  { id: 'start', label: 'Start here', question: 'What should I see before the call?' },
  { id: 'system', label: 'How it works', question: 'How does this actually bring me clients?' },
  // Labelled like its story circle (Marcel, 2026-12-01: "the AI avatars").
  { id: 'avatars', label: 'The AI avatars', question: 'Do I have to be on camera?' },
  { id: 'build', label: 'What you get', question: 'What exactly am I paying for?' },
  { id: 'numbers', label: 'The math', question: 'Will ads make money for my firm?' },
  { id: 'price', label: 'The price', question: "What's the catch?" },
  { id: 'trust', label: 'Trust', question: "I've been burned before. Why you?" },
  { id: 'call', label: 'Your call', question: 'What happens on the call?' },
];

// ── The posts ─────────────────────────────────────────────────────────────

export const POSTS: LibraryPost[] = [
  // ── Start here ──────────────────────────────────────────────────────────
  {
    // Marcel's welcome (2026-12-10): what the Bottleneck Analysis is for,
    // and why the numbers and the price come before it. First in the feed
    // and first in the Start here story. The caption follows what he says
    // in it, in his voice. No call length here: the call prep says it.
    id: 'welcome',
    topic: 'start',
    author: { kind: 'marcel' },
    media: QUESTION_REELS.welcome,
    caption:
      'Your call is booked. It’s a Bottleneck Analysis: we find what’s actually holding your firm back from scaling, and you leave with a breakdown of what needs fixing.\n\nRight below this video: how ad spend works with a dialed-in tax planning offer, and what it could yield. Then our pricing, all of it. It’s an analysis call, but I’d rather you know the investment up front, so if we’re a fit, there are no surprises.\n\nDon’t be overwhelmed if a lot is broken. The more that is, the more room there is to grow.\n\nSee you on the call.',
  },
  // The rest of Start here came out on 2026-12-01 (Marcel: too many
  // pieces at the top put a prospect in analysis paralysis). 'one-thing-first'
  // (accept the invite, or reply CONFIRM) is now the steps at the top of the
  // page; 'how-to-use' was the same instructions as a carousel; and
  // 'daniela-intro', the whole Candor intro (INTRO_PLAYBACK_ID), is hidden.
  // Its chapters are still their own posts further down.
  // ── How it works ────────────────────────────────────────────────────────
  {
    id: 'tax-planning-first',
    topic: 'system',
    author: { kind: 'daniela' },
    media: clip(DANIELA_CHAPTERS.system.clip, DANIELA_CHAPTERS.system.end),
    caption:
      'Going from $1 million to $10 million is often easier than going from zero to $1 million. If your firm has flatlined, it’s rarely a talent problem. It’s a system problem.\n\nThe system starts with tax planning as your acquisition strategy, not one more service on the menu. A planning client is worth far more than a returns client, and usually stays for bookkeeping and payroll too. Then a funnel with a qualifier keeps the wrong clients off your calendar.',
    answers: 'Why lead with tax planning?',
  },
  {
    id: 'hire-from-an-ad',
    topic: 'system',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.hireFromAnAd,
    caption:
      'Most firms believe serious owners only come through referrals, and that social ads only bring bargain hunters. But those owners scroll Facebook and Instagram like everyone else.\n\nAn owner rarely signs on the strength of an ad alone. The ad opens the door; the funnel behind it earns the trust. A website that positions you as the planning firm, not a drop-off for returns. A shift in how they see the tax they pay. And a qualifier that screens owners before they reach your calendar, with their answers in front of you before the call.',
    answers: 'Would a serious owner really hire a CPA from an ad?',
  },
  {
    id: 'pain-not-callout',
    topic: 'system',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.painNotCallout,
    caption:
      '“Paying over six figures in taxes?” A callout like that asks people to pick themselves out by a number, and the people who raise a hand are usually curious, not hurting. Curious owners tend to shop the fee.\n\nWhat usually works better is pain before profile. Don’t call out the bracket; call out the loss they already feel, like writing the IRS a check for $1.25 million. That owner doesn’t need a number to recognize themselves.\n\nOn the call, we’ll show you the hooks we’d run for your firm.',
    answers: 'Why not just call out who we’re targeting?',
  },
  {
    id: 'right-clients',
    topic: 'system',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.rightClients,
    caption: `Most people scrolling Facebook and Instagram run from callout ads, and almost everyone is running them. Nobody wants to be yelled at, and the owners you actually want rarely stop for it.\n\nWhat usually works is describing exactly what they’re going through, like writing the IRS a seven-figure check. Then every piece filters: the pain-point message, the qualifying questions, the copy, the presenter and the ad itself, all built for owners who can afford ${usd(AGENCY_ENGAGEMENT_LOW)} to ${usd(AGENCY_ENGAGEMENT_HIGH)} in planning, not the cheapest return in town.`,
    answers: 'How do we keep the wrong clients out?',
  },
  {
    id: 'creative-targets',
    topic: 'system',
    author: { kind: 'daniela' },
    media: clip(DANIELA_CHAPTERS.meta.clip, DANIELA_CHAPTERS.meta.end),
    caption:
      'The creative does the targeting. The video, the photo and the copy underneath tell Meta who an ad is for, and Meta puts it in front of them.\n\nMeta’s Andromeda update tends to favor advertisers who feed it lots of fresh creative, so yours is refreshed typically every 7 to 14 days, depending on performance.',
    answers: 'How do the ads find the right people?',
  },
  {
    // The ads we'd make for a firm, as a video carousel (Marcel, 2026-12-04:
    // "use this as a video carousel ... add these four videos first and
    // have her video last"). The essential answer to the 'ad-content'
    // question.
    //
    // First, four of the library's AI avatars, Abbey, Grace, Rene and
    // Aniyah, each in a 20-second ad of the kind a firm's prospects see.
    // Read from their burned-in captions: "These are the ads your prospects
    // see. Every one is fully scripted and done for you. No recording, no
    // becoming a YouTube or Instagram influencer, no hopping on camera like
    // many agencies ask." Banner "ADS YOU NEVER HAVE TO FILM" (Rene's: "YOUR
    // ADS, WITHOUT THE CAMERA").
    //
    // Last, Jasmine's full example ad, this post on its own until then
    // (2026-12-01: "the Jasmine video"). Its banner reads "The polarizing
    // content we use to get you planning clients!"; the ad underneath is
    // "filers, not planners", 84.0 s. The caption quotes its own words.
    // All five are 1080x1920.
    //
    // The id stays Jasmine's post's, so the checklist, the AI avatars
    // circle, saved progress and the portal's activity carry over. Email 11
    // is about Jasmine's ad, so its ?play= link opens on her slide
    // (playSlide). Moved up from last of FEED_LEAD to fourth, right after
    // the system carousel, with "Cold ads don't work unless you do this"
    // fifth (Marcel, 2026-12-04: "Move it to 4 and move cold ads to 5").
    id: 'ad-filers-not-planners',
    topic: 'system',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      // Poster 1 s on each: the banner is up and they're saying their name
      // (Jasmine: holding the tax code open). Frame 0 is a blur on the
      // avatars' and has no banner on Jasmine's.
      slides: [
        reel('4eaUKIphMd2vzo2qbdoeAqLADHJK9Bm01GaZS5y7ucfI', 'Ad creative — ads you never have to film (Abbey)', 20.1, 1),
        reel('Qv7dWEUVmCFZaQGdgfB8SYo6BFd00uNFjPZSZwiS9OfU', 'Ad creative — ads you never have to film (Grace)', 18.6, 1),
        reel('00wYfQ5701znV1PEMNvOtrm6GhA1chHKy501F8edDhtWR4', 'Ad creative — your ads, without the camera (Rene)', 20.3, 1),
        reel('YoYaZQdGUnA3gNpo44jpXbTj02rvdDC4pscd01ng01U3DE', 'Ad creative — ads you never have to film (Aniyah)', 19.1, 1),
        reel('27p2aJt7XHXrLbHKXShmCKzjsMo1EgRl18fG28XW9z4', 'Ad creative — filers, not planners', 84.0, 1),
      ],
    },
    playSlide: 4,
    caption:
      'The ads we’d make for your firm. Swipe through five.\n\nAbbey, Grace, Rene and Aniyah are four of our AI avatars, each in the kind of ad your prospects would see. Every one is scripted and made for you: nobody at your firm records anything, plays influencer on YouTube or Instagram, or hops on camera the way many agencies ask.\n\nThe last is Jasmine’s, a full example. It opens: “Here’s the tax code. Look how big this thing is. Do you think your CPA is using all of it to keep more of your money legally?” It’s polarizing on purpose: it names strategies most high earners have never heard from their CPA, then says the uncomfortable part out loud. A lot of firms are filers, not planners.\n\nEvery avatar is AI-generated, every ad is written for your firm, and the creative is refreshed typically every 7 to 14 days.',
    answers: 'What type of content would you be creating for the ads?',
  },
  {
    id: 'ad-thanksgiving',
    topic: 'system',
    author: { kind: 'nexli' },
    media: adReel('thanksgiving', 88.2),
    caption: `An example ad from our creative library: “${adCreative('thanksgiving').primaryText.split('.')[0]}.”\n\nThe angle is the call that came too late. It speaks to the high earner who already suspects they’re overpaying, and offers a conversation, not a sales pitch for a firm. Every client’s ads are made for that client.`,
    answers: 'What do the ads actually look like?',
  },
  {
    id: 'ad-statics',
    topic: 'system',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: ['not-normal', 'before-year-close', 'compounding'].map((id) => {
        const a = adCreative(id);
        return { kind: 'image' as const, src: a.src!, alt: `Example ad: ${a.angle}`, ratio: 9 / 16 };
      }),
    },
    caption:
      'Same argument, different formats. We test an angle as a video and as a static, run several at once, and let the spend decide which one keeps running.\n\nOne perfect ad is a guess. Several angles at once is a test.',
  },
  {
    id: 'ad-overpaid',
    topic: 'system',
    author: { kind: 'nexli' },
    media: adReel('overpaid', 52.6),
    caption: `“${adCreative('overpaid').primaryText.split('.').slice(0, 3).join('.')}.”\n\nAnother example from the library, closing on our demo firm, ${DEMO_FIRM_NAME}. Yours closes on yours.`,
  },
  {
    id: 'ad-tier-list',
    topic: 'system',
    author: { kind: 'nexli' },
    media: adReel('tier-list', 259.5),
    caption: `“${adCreative('tier-list').primaryText.split('. ').slice(0, 2).join('. ')}.”\n\nA longer example from the library: tax strategies ranked from S-tier to D-tier. Teaching first is how an ad earns the call from someone who’d never answer a cold pitch.`,
  },
  {
    id: 'never-one-ad',
    topic: 'system',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: 'How we run your ads', title: 'One perfect ad is *a guess.*', body: 'Several angles at once is a test. So we never run just one.', tone: 'warm' },
        {
          kind: 'text',
          kicker: 'A month inside the account',
          title: 'Some angles *scale.* Some get paused.',
          list: [
            'Scaling: the angles bringing in calls get more of the budget',
            'Testing: new angles run against them',
            'Paused: what isn’t working stops, and you hear why in the weekly update',
          ],
        },
        {
          kind: 'text',
          kicker: 'Fresh creative',
          title: 'Refreshed typically every *7 to 14 days.*',
          body: 'Meta’s Andromeda update tends to favor advertisers who feed it lots of fresh creative. An ad that runs for months gets tired, and tired ads get expensive.',
        },
        {
          kind: 'text',
          kicker: 'Your part',
          title: 'You never write a script or *film a frame.*',
          body: 'We write it, produce it and run it. Your job is the calls.',
          tone: 'green',
        },
      ],
    },
    caption: 'What a campaign looks like from the inside, and why the creative never sits still.',
  },
  {
    id: 'referrals',
    topic: 'system',
    author: { kind: 'daniela' },
    media: clip(objection('referrals')),
    caption: '“Most of my work comes from referrals, and that has worked well. Why would I pay for ads?”\n\nDaniela answers it in under 30 seconds.',
    answers: 'Referrals work fine for me.',
  },
  {
    id: 'warm-as-referrals',
    topic: 'system',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.warmAsReferrals,
    caption:
      'Referrals close better than ads. Of course they do: a friend already explained how your firm works before they ever called you.\n\nMost ad funnels send owners into a call with no idea what they’re walking into. We do that explaining for you, at scale: a library like this one, with short videos from an AI presenter, sent by email and text right up to the call. So the owners your ads bring arrive understanding how you work, the way a referral does.',
    answers: 'Referrals close better than ads.',
  },
  {
    id: 'show-up',
    topic: 'system',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.showUp,
    caption:
      'When someone books a call, they aren’t sold yet. A reminder text tells them what time it is. It doesn’t give them a single reason to show up.\n\nThe window between booking and the call is where the prospect is actually won. So we fill it: a library of short videos on who you are, how you work and the questions they really have, sent by email and text right up to the call. You’re scrolling ours right now.\n\nThe owners who watch arrive already knowing how you work, so the call usually becomes a conversation about when to start.',
    answers: 'How do you get them to actually show up?',
  },

  // ── No filming: the avatars ─────────────────────────────────────────────
  {
    id: 'agencies-dont-want-this',
    topic: 'avatars',
    author: { kind: 'daniela' },
    media: {
      kind: 'video',
      playbackId: DANIELA_PAGE_VIDEO!.playbackId,
      title: 'AI avatar: Daniela',
      posterTime: DANIELA_PAGE_VIDEO!.posterTime,
      seconds: DANIELA_PAGE_VIDEO!.seconds,
    },
    caption:
      '“Ad agencies don’t want you to see this.” Most agencies need you on camera, recording video after video while you run your firm, so their ads have something to run.\n\nWe don’t. Your ads are made with an AI-generated avatar, cast for your firm. Daniela is AI-generated too.',
    answers: 'Do I have to be on camera?',
    cta: { label: 'See the AI avatars', href: '/ai-avatars' },
  },
  {
    id: 'no-camera',
    topic: 'avatars',
    author: { kind: 'daniela' },
    media: clip(DANIELA_CHAPTERS.creative.clip, DANIELA_CHAPTERS.creative.end),
    caption:
      'If you’ve hired an agency before, you know the drill: scripts, filming days, recording video after video while running your firm.\n\nWith AI-generated creative you don’t get on camera, and you don’t have to become a YouTube or Instagram influencer.',
    answers: 'I don’t have time to make content.',
  },
  {
    id: 'meet-the-avatars',
    topic: 'avatars',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        ...FEATURED_AVATARS.map(
          (a): VideoMedia => ({
            kind: 'video',
            playbackId: a.playbackId!,
            title: `AI avatar: ${a.name}`,
            posterTime: 0,
            poster: `/ai-avatars/${a.slug}/portrait.webp`,
            seconds: Math.round(AVATAR_SECONDS[a.slug] ?? 7),
          }),
        ),
        {
          kind: 'text',
          kicker: 'The library',
          title: `${AI_AVATARS.length} avatars. *One per firm.*`,
          body: 'While you’re our client, no other client’s ads use yours. Every one is AI-generated.',
          tone: 'green',
        },
      ],
    },
    caption: `Swipe to meet four of them: ${FEATURED_AVATARS.map((a) => a.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Every one is AI-generated, and none is a stock face another agency runs for every client.`,
    cta: { label: `Browse all ${AI_AVATARS.length} avatars`, href: '/ai-avatars#library' },
  },
  {
    id: 'own-avatar',
    topic: 'avatars',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: 'The problem', title: 'Most agencies run *the same ads* for every client.', body: 'Same people, same ad, a different firm’s name on it.', tone: 'warm' },
        { kind: 'text', kicker: 'What it costs you', title: 'Firms that look the same *get priced the same.*', body: 'That’s ad fatigue, and it turns your firm into a commodity.', tone: 'warm' },
        { kind: 'text', kicker: 'One avatar, one firm', title: 'While you’re a client, *no other client’s ads use yours.*', body: 'Your firm gets its own face, which is how it becomes a brand.' },
        {
          kind: 'text',
          kicker: 'Cast, not picked from a menu',
          title: 'We cast it from your firm, your market and *the clients you want.*',
          body: 'Who appears in an ad changes who Meta shows it to, so the face is a targeting decision.',
        },
        { kind: 'text', kicker: 'And your part', title: 'Nobody at your firm *films anything.*', body: 'Every avatar is AI-generated. We write, produce and refresh the ads.', tone: 'green' },
      ],
    },
    caption: 'Why your firm gets its own face in its ads, and why we cast it instead of handing you a catalogue.',
    answers: 'Won’t I look like every other firm?',
    cta: { label: 'See how the avatars work', href: '/ai-avatars' },
  },

  // ── What you get ────────────────────────────────────────────────────────
  {
    // The system, slide by slide (Marcel, 2026-12-01: "the website, the
    // portal, the avatar system and the ads... so they see the system
    // that's built for them"). Each slide's link opens its numbered part of
    // /booking-confirmed-b (01 to 04), where they can click through it, and
    // where the visit is tracked. Third in the feed for everyone, right
    // after the price (FEED_LEAD, 2026-12-02).
    id: 'the-system',
    topic: 'build',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        {
          kind: 'showcase',
          kicker: '01 · Your website',
          title: 'The website your clients *land on.*',
          device: 'phone',
          image: { kind: 'image', src: '/library/website-phone.jpg', alt: `The ${DEMO_FIRM_NAME} demo website on a phone`, ratio: 780 / 1688 },
          cta: { label: '01 · Click through the live website', href: '/booking-confirmed-b#website' },
        },
        {
          kind: 'showcase',
          kicker: '02 · Your portal',
          title: 'Where your clients *sign, upload and pay.*',
          device: 'browser',
          image: { kind: 'image', src: '/email/system/portal.jpg', alt: 'The branded client portal', ratio: 1200 / 722 },
          cta: { label: '02 · Try the portal yourself', href: '/booking-confirmed-b#portal' },
        },
        {
          kind: 'showcase',
          kicker: '03 · Your AI avatar',
          title: 'Your ads need a face. *Not yours.*',
          device: 'phone',
          image: { kind: 'image', src: '/ai-avatars/jasmine/05-selfie-turquoise.webp', alt: 'Jasmine, one of the AI avatars, in the outfit from her ad', ratio: 893 / 1600 },
          cta: { label: '03 · Meet your AI avatar', href: '/booking-confirmed-b#avatars' },
        },
        {
          kind: 'showcase',
          kicker: '04 · Your ads',
          title: 'Several angles at once. *The spend decides.*',
          device: 'phone',
          image: { kind: 'image', src: adCreative('not-normal').src!, alt: `Example ad: ${adCreative('not-normal').angle}`, ratio: 1080 / 1920 },
          cta: { label: '04 · See the ads we’d run', href: '/booking-confirmed-b#ads' },
        },
      ],
    },
    caption: `The system we build for you, in four parts. Swipe through them, then tap the link under each one to click through it yourself.

Your website, on your own domain. Your branded client portal. Your AI avatar, the face of your ads, so nobody at your firm films a thing. And the ads themselves, several angles at once, refreshed typically every 7 to 14 days.`,
    answers: 'What exactly are you building for me?',
  },
  {
    id: 'website',
    topic: 'build',
    author: { kind: 'nexli' },
    media: {
      kind: 'showcase',
      kicker: 'Your website',
      title: 'The website a high earner *judges you by.*',
      device: 'phone',
      image: { kind: 'image', src: '/library/website-phone.jpg', alt: `The ${DEMO_FIRM_NAME} demo website on a phone`, ratio: 780 / 1688 },
    },
    caption: `This is ${DEMO_FIRM_NAME}, our demo firm. A real website, built to turn a tax planning prospect into a booked call. Yours is built the same way, on your own domain and in your brand.\n\nIt’s live. Tap through and click around.`,
    answers: 'I already have a website.',
    cta: { label: 'Open the live demo site', href: DEMO_FIRM_SITE_PATH },
  },
  {
    id: 'portal',
    topic: 'build',
    author: { kind: 'nexli' },
    media: {
      kind: 'showcase',
      kicker: 'Your client portal',
      title: 'Where your clients *sign, upload and pay.*',
      device: 'browser',
      image: { kind: 'image', src: '/email/system/portal.jpg', alt: 'The branded client portal', ratio: 1200 / 722 },
    },
    caption:
      'Your branded client portal: engagement letters with legally binding e-signature, tax organizers that ask by entity type and chase the documents, invoicing with online payments, and secure messaging. The part your clients log into every year.',
    cta: { label: 'See the portal demo', href: '/booking-confirmed-b#portal' },
  },
  {
    id: 'who-does-what',
    topic: 'build',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.whoDoesWhat,
    caption: `A lot of agencies hand you a to-do list: record videos, write emails, chase leads. That’s a second job.\n\nHere’s how the work splits with us. Our end: the ads, with nobody at your firm on camera; the website, the funnel and the qualifier; automated follow-up for everyone who doesn’t book; the client portal; and a report every week. Your end: deliver the planning, pay Meta directly on your own card (at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, separate from our fee), and show up to the calls.`,
    answers: 'Won’t this mean more work for my team?',
  },
  {
    id: 'included',
    topic: 'build',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: 'What’s included', title: 'Everything, for *one monthly fee.*', body: 'No setup fee. Swipe for the list.' },
        { kind: 'text', kicker: 'Built for you', title: 'The system', list: AGENCY_INCLUDED.slice(0, 5) },
        { kind: 'text', kicker: 'Run for you', title: 'The growth', list: AGENCY_INCLUDED.slice(5) },
      ],
    },
    caption: 'We don’t sell the pieces separately, because they don’t work separately.',
    answers: 'What exactly am I paying for?',
  },
  {
    // The id keeps "21" because booking emails already sent link to
    // &play=first-21-days. The build is 7 to 14 days since 2026-12-11.
    id: 'first-21-days',
    topic: 'build',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: 'Day 0', title: 'You sign. *We start the build.*', body: `You sign the ${AGENCY_RETAINER_TERM_MONTHS}-month agreement and pay the first month, ${usd(AGENCY_RETAINER_MONTHLY)}. There’s no setup fee for the build.` },
        { kind: 'text', kicker: 'Days 1–3', title: 'We collect *assets and access.*', body: 'Logo, bios, services, your ad account and domain. This is the only part that needs you.' },
        {
          kind: 'text',
          kicker: `By day ${AGENCY_LAUNCH_DAYS_MAX}`,
          title: '*Everything is live.*',
          // Live, not "yours": what we build is theirs once the six months
          // are paid (Marcel, 2026-12-10), so launch day doesn't say so.
          body: 'Website, client portal, funnel, automations, texting registration, your ad account and invoicing, set up and running for you.',
          tone: 'green',
        },
        {
          kind: 'text',
          kicker: `From day ${AGENCY_LAUNCH_DAYS_MAX}`,
          title: 'Campaigns run. *Your calendar fills.*',
          body: 'Screened tax-planning prospects start booking onto your calendar. We report every week, so you see the pace rather than waiting to find out.',
        },
      ],
    },
    caption: `What happens after you sign. The build takes ${AGENCY_LAUNCH_WINDOW} once we have your assets and access, and ${AGENCY_LAUNCH_OUTSIDE} if they’re slow to come back. The rest is the ad platform’s and the carriers’ own reviews, which nobody controls.`,
    answers: 'How soon is it running?',
  },
  {
    id: 'what-you-own',
    topic: 'build',
    author: { kind: 'nexli' },
    // Marcel, 2026-12-09 (the new letter): what we build becomes theirs once
    // the six months are paid; their domain, ad account and data always are.
    // 2026-12-10, Marcel: "not theirs until they stay the full 6 months or
    // unless they paid outright", so the upfront route is named here too
    // (not its price: that stays on /pitch and the legal pages).
    media: {
      kind: 'text',
      kicker: 'What do I actually own?',
      title: `Yours once *the ${AGENCY_RETAINER_TERM_MONTHS} months are paid.*`,
      body: `Your domain, ad account and client data are always yours. The website, portal, funnel and automations become yours with your ${AGENCY_FINAL_PAYMENT_ORDINAL} monthly payment, or right away if you pay all ${AGENCY_RETAINER_TERM_MONTHS} months upfront. The ad creative stays ours.`,
    },
    caption: faq('What do I actually own'),
    answers: 'What if we part ways?',
  },
  {
    id: 'security',
    topic: 'build',
    author: { kind: 'nexli' },
    media: {
      kind: 'text',
      kicker: 'Your clients’ data',
      title: 'Encrypted at rest. *Encrypted in transit.*',
      list: ['AES-256 at rest, TLS in transit', 'Built to GLBA/FTC Safeguards', 'IRS Publication 4557', 'Per-client access: no client sees another'],
    },
    caption: faq('How secure'),
    answers: 'Is it secure enough for client data?',
  },

  // ── The math ────────────────────────────────────────────────────────────
  {
    // Best case, average and below average at the budget they pick
    // (SCENARIO_DATA). Second in the feed for everyone, right after the
    // welcome (Marcel, 2026-12-06), with the price right after it.
    id: 'ad-spend-scenarios',
    topic: 'numbers',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      // The ramp comes straight after the three cases: it says which of
      // them to expect while the messaging is being dialed in.
      slides: (['cover', 'best', 'average', 'worst', 'ramp', 'compare', 'assumptions'] as const).map((view) => ({ ...SCENARIO_DATA, view })),
    },
    caption: `What your ad budget could turn into: best case, average and below average.\n\nTap ${SCENARIO_SPENDS.map(usdShort).join(', ').replace(/, ([^,]*)$/, ' or $1')} a month on any slide and every slide moves with it. The math is the ROAS calculator’s: its benchmarks for cost per booked call, show-up rate and close rate, with each new client a ${usd(SCENARIO_PRICE)} tax planning engagement. Planning engagements usually run ${usd(AGENCY_ENGAGEMENT_LOW)} to ${usd(AGENCY_ENGAGEMENT_HIGH)}.\n\nTypically, the first ${SCENARIO_TESTING_DAYS} days are testing: dialing in the angles and messaging that work for your firm, and it’s different for every business and every ad account. Think of your first property deal: you invest in it, build it up, then sell. Once the messaging is dialed in, that’s when the better scenarios come into reach.\n\nIt counts your ad spend, not our fee: that’s the price carousel. Benchmark inputs, not a forecast for your firm. Run it with your own fee and budget in the calculator.`,
    answers: 'What could my ad budget turn into?',
    cta: { label: 'Run your own numbers', href: ROAS_CALCULATOR_PATH },
  },
  {
    id: 'leads-not-engagements',
    topic: 'numbers',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.leadsNotEngagements,
    caption:
      'If your ads bring in leads but not enough signed planning engagements, more leads usually aren’t the fix. The leak is the gap between a lead and an engagement.\n\nMost ads are tuned for cheap form fills, with no belief shift and no qualifier, so partners spend their calls covering the basics with people who rarely sign. We optimize for booked calls and owners who show up, and the weekly report shows the cost per lead, per booked call, per show-up and per new client, so you see which stage leaks instead of guessing.\n\nBefore the call, pull your numbers: leads, booked calls, show-ups and signed clients. We’ll find your gap together.',
    answers: 'We get leads. Why don’t they sign?',
    cta: { label: 'Run your numbers', href: ROAS_CALCULATOR_PATH },
  },
  {
    id: 'the-math',
    topic: 'numbers',
    author: { kind: 'daniela' },
    media: clip(DANIELA_CHAPTERS.math.clip, DANIELA_CHAPTERS.math.end),
    caption: `The math, in half a minute. A booked call typically runs $150 to $250 with winning creatives, so ${usd(AD_SPEND)} a month in ads is roughly 20 to 33 booked calls. Tax planning engagements usually land between ${usd(AGENCY_ENGAGEMENT_LOW)} and ${usd(AGENCY_ENGAGEMENT_HIGH)}.\n\nThese are examples, not promises.`,
    answers: 'Will ads make money for my firm?',
  },
  {
    id: 'see-the-math',
    topic: 'numbers',
    author: { kind: 'nexli' },
    media: {
      kind: 'showcase',
      kicker: 'See the Math',
      title: `What ${usd(AD_SPEND)} a month in ads *can turn into.*`,
      device: 'browser',
      image: { kind: 'image', src: '/email/math/scenarios.jpg', alt: 'The three scenarios from See the Math', ratio: 1200 / 675 },
    },
    caption: `Three scenarios from ${usd(AD_SPEND)} a month in ads and a ${usd(PLAN_FEE)} plan, every step rounded down:\n\n${MATH.map(
      ({ s, c }) => `${s.label}: ${c.bookedCalls} booked calls → ${c.callsHeld} held → ${c.clients} clients, ${usd(c.newFees)} in new fees, ${times(c.multiple)} the whole monthly bill`,
    ).join('\n')}\n\nThe whole monthly bill is our fee and your ads, ${usd(MONTHLY_TOTAL)}. Examples, not promises: every assumption is on the page.`,
    cta: { label: 'Open See the Math', href: '/math' },
  },
  {
    id: 'roas-calculator',
    topic: 'numbers',
    author: { kind: 'nexli' },
    media: {
      kind: 'showcase',
      kicker: 'ROAS calculator',
      title: 'Do you know what one booked call *costs you?*',
      device: 'phone',
      image: { kind: 'image', src: '/library/roas-phone.jpg', alt: 'The ROAS calculator’s results on a phone', ratio: 780 / 1688 },
    },
    caption: `Most firms running ads can’t say. Put in your daily budget and your fee, and the calculator shows cost per lead, booked calls, show rate, clients, revenue and ROAS, best case to worst.\n\nAt its defaults (${usd(ROAS.daily)} a day, about ${usd(ROAS.spend)} a month, a ${usd(ROAS.price)} fee), the average case is about ${ROAS.calls} booked calls, ${ROAS.clients} clients, ${usd(ROAS.revenue)} and ${ROAS.roas}x. ${ROAS.breakEven === 1 ? 'One client covers' : `${ROAS.breakEven} clients cover`} the ads. Benchmark inputs, not a forecast for your firm.`,
    answers: 'I don’t know my numbers.',
    cta: { label: 'Open the ROAS calculator', href: ROAS_CALCULATOR_PATH },
  },
  {
    id: 'nine-numbers',
    topic: 'numbers',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: 'Save this one', title: 'The 9 numbers every firm running ads *should know.*', body: 'With the VSL call-funnel ranges for high-income earners, best case to worst.' },
        {
          kind: 'text',
          kicker: 'What it costs',
          title: 'Spend, leads, *calls*',
          list: [
            'Monthly ad spend: your daily budget × 30',
            `Cost per lead: ${usd(VSL_B2C.best.cpl)}–${usd(VSL_B2C.worst.cpl)}`,
            `Cost per booked call: ${usd(VSL_B2C.best.cpbc)}–${usd(VSL_B2C.worst.cpbc)}, the number that matters most`,
          ],
        },
        {
          kind: 'text',
          kicker: 'What converts',
          title: 'Show-ups, closes, *clients*',
          list: [
            `Show-up rate: ${VSL_B2C.worst.show}–${VSL_B2C.best.show}% of booked calls happen`,
            `Close rate: ${VSL_B2C.worst.close}–${VSL_B2C.best.close}% of calls that happen sign`,
            'Clients: calls that happen × close rate, in whole clients',
          ],
        },
        {
          kind: 'text',
          kicker: 'What it returns',
          title: 'Revenue, ROAS, *break-even*',
          list: ['Revenue: clients × your engagement fee', 'ROAS: revenue ÷ ad spend; above 1x, the ads paid for themselves', 'Break-even: clients a month that cover the ad spend'],
          tone: 'green',
        },
      ],
    },
    caption: 'If you’re running ads, or about to, these are the numbers to know cold. The calculator works all nine out for your own budget and fee.',
    cta: { label: 'Run your own numbers', href: ROAS_CALCULATOR_PATH },
  },
  {
    id: 'capacity',
    topic: 'numbers',
    author: { kind: 'daniela' },
    media: clip(objection('capacity')),
    caption: '“What if this works and my firm can’t service the clients it brings in?” The best problem a firm can have. Daniela’s answer, in 20 seconds.',
    answers: 'What if I can’t handle the volume?',
  },

  // ── The price ───────────────────────────────────────────────────────────
  {
    // ONE CAROUSEL (Marcel, 2026-11-30): the price, then the four
    // performance-pay slides, so the fee and how the 10% works are read
    // together. Performance pay used to be its own post after this one.
    // Second in the feed for everyone (FEED_LEAD), with its link to the
    // full pricing on /booking-confirmed-b (Marcel, 2026-12-01: "easier to
    // have them look at that, and also for tracking reasons").
    id: 'the-price',
    topic: 'price',
    author: { kind: 'nexli' },
    media: {
      kind: 'carousel',
      slides: [
        {
          kind: 'showcase',
          kicker: 'The price',
          title: `${usd(AGENCY_RETAINER_MONTHLY)} a month. *No setup fee.*`,
          device: 'phone',
          image: { kind: 'image', src: '/library/price-phone.jpg', alt: 'The pricing on the booking page', ratio: 780 / 1688 },
        },
        { kind: 'text', kicker: 'Performance pay', title: `It’s not ${AGENCY_PERFORMANCE_PERCENT} of *every sale.*`, body: PERFORMANCE_SIMPLE_RULE },
        {
          kind: 'text',
          kicker: 'A quiet month',
          title: `${AGENCY_PERFORMANCE_PERCENT} is ${usd(QUIET_MONTH.share)}. *Nothing more to pay.*`,
          sum: [
            { label: 'Collected from clients the ads brought', value: usd(QUIET_MONTH.collected) },
            { label: 'Minus your ad spend', value: `−${usd(QUIET_MONTH.adSpend)}` },
            { label: 'Minus commissions', value: `−${usd(QUIET_MONTH.commissions)}` },
            { label: 'Net attributed revenue', value: usd(QUIET_MONTH.net) },
            { label: `Invoiced on top of the ${usd(AGENCY_RETAINER_MONTHLY)}`, value: usd(QUIET_MONTH.additional) },
          ],
          tone: 'green',
        },
        {
          kind: 'text',
          kicker: 'A big month',
          title: `${AGENCY_PERFORMANCE_PERCENT} is ${usd(BIG_MONTH.share)}. *You already paid ${usd(BIG_MONTH.credit)}.*`,
          sum: [
            { label: 'Collected from clients the ads brought', value: usd(BIG_MONTH.collected) },
            { label: 'Minus your ad spend', value: `−${usd(BIG_MONTH.adSpend)}` },
            { label: 'Minus commissions', value: `−${usd(BIG_MONTH.commissions)}` },
            { label: 'Net attributed revenue', value: usd(BIG_MONTH.net) },
            { label: `${AGENCY_PERFORMANCE_PERCENT} of the ${usd(BIG_MONTH.above)} above ${usd(PERFORMANCE_THRESHOLD)}`, value: usd(BIG_MONTH.additional) },
          ],
        },
        {
          kind: 'text',
          kicker: 'What counts',
          title: 'Only revenue from *the clients our ads bring you.*',
          body: `${PERFORMANCE_YOURS} It isn’t your firm’s revenue, and it isn’t your net profit.`,
          tone: 'green',
        },
      ],
    },
    caption: `${usd(AGENCY_RETAINER_MONTHLY)} a month, with no setup fee, ${AGENCY_RETAINER_TERM_MONTHS} months at a time. Your ad budget is separate: at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, paid straight to Meta on your own card. It never passes through us.\n\nThen there’s the ${AGENCY_PERFORMANCE_PERCENT} performance pay, which is not what it sounds like. Swipe to see it worked out on a quiet month and a big one.\n\n${PERFORMANCE_PLAIN}`,
    answers: 'What does it cost?',
    cta: { label: 'See the full pricing', href: '/booking-confirmed-b#price' },
  },
  {
    id: 'price-built',
    topic: 'price',
    author: { kind: 'nexli' },
    media: {
      kind: 'text',
      kicker: 'How is the price built?',
      title: `${usd(AGENCY_RETAINER_MONTHLY)} a month. *${AGENCY_RETAINER_TERM_MONTHS} months at a time.*`,
      list: [
        'No setup fee: billing starts with the first month, when you sign',
        `Your ads: at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, paid to Meta on your own card`,
        `${AGENCY_PERFORMANCE_PERCENT} performance pay, above ${usd(PERFORMANCE_THRESHOLD)} of net attributed revenue a month`,
        `No early cancellation; renews for ${AGENCY_RETAINER_TERM_MONTHS} months unless you give ${AGENCY_RENEWAL_NOTICE_DAYS} days’ notice`,
      ],
    },
    caption: faq('How is the price built'),
  },
  {
    id: 'diy',
    topic: 'price',
    author: { kind: 'daniela' },
    media: clip(objection('diy')),
    caption: '“Couldn’t I just run the ads myself, or have someone in the office do it?” Daniela’s answer, in 20 seconds.',
    answers: 'Can’t I do this myself?',
  },
  {
    // Its caption follows what the reel says (read from its burned-in captions).
    id: 'wait-for-tax-season',
    topic: 'price',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.waitForTaxSeason,
    caption:
      '“Can’t I just wait until tax season is over?” Daniela’s answer to the owner asking it: no. That exact thinking is why the firm is stuck where it is.\n\nTax season hits, the cash comes in, you’re a little liquid, and everything gets pushed off again. Another year the firm doesn’t grow the way you want, and still can’t run without you.\n\nThe firm that runs without you doesn’t get built after tax season. It gets built when you stop waiting.',
    answers: 'Should I wait until after tax season?',
  },

  // ── Trust ───────────────────────────────────────────────────────────────
  {
    id: 'will-you-deliver',
    topic: 'trust',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.willYouDeliver,
    caption: `If an agency has burned you before, you should be skeptical of us too. So don’t judge us on promises. Judge the process: the ad, the booking and everything after it, this library included. What we’re doing for you right now is what we do for your firm’s prospects.\n\nNobody should decide on ${usd(AGENCY_RETAINER_MONTHLY)} a month off one ad, so you get the time and the content to decide first. Your prospects get the same journey, built around one pain: overpaying the IRS. By the call, a qualified owner already sees why planning is the obvious move.\n\nMost agencies don’t tie their pay to results. ${PERFORMANCE_SIMPLE_RULE} So we only earn more when your firm does.\n\nHas a past agency done any of this for you?`,
    answers: 'How do I know you’ll actually deliver?',
  },
  {
    id: 'burned',
    topic: 'trust',
    author: { kind: 'daniela' },
    media: clip(objection('burned')),
    caption: '“I’ve hired a marketing agency before and it didn’t work. Why would this be any different?”\n\nIf that’s you, watch this before anything else.',
    answers: 'I’ve been burned by an agency before.',
  },
  {
    id: 'five-questions',
    topic: 'trust',
    author: { kind: 'marcel' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: 'Before you hire anyone', title: '5 questions to ask any agency. *Us included.*', body: 'If an agency gets vague on any of them, that’s your answer.', tone: 'warm' },
        {
          kind: 'text',
          kicker: 'Ask every one',
          title: 'The *five questions*',
          list: [
            'What does it cost every month, and what does that cover?',
            'How long am I locked in?',
            'If I leave, who owns the website and everything you built?',
            'What happens if it doesn’t work?',
            'I’ve been burned before. Why would this be any different?',
          ],
        },
        {
          kind: 'text',
          kicker: 'Our answers',
          title: 'Straight, and *in writing.*',
          list: [
            `${usd(AGENCY_RETAINER_MONTHLY)} a month, no setup fee; your ads paid to Meta directly`,
            `A ${AGENCY_RETAINER_TERM_MONTHS}-month initial term, stated up front, with no early cancellation`,
            `Yours once the ${AGENCY_RETAINER_TERM_MONTHS} months are paid, all but the ad creative`,
            'No guarantees. Be careful of anyone who offers one',
            'Marcel, the founder, runs your account',
          ],
          tone: 'green',
        },
      ],
    },
    caption: 'Every firm owner should get a straight answer to these before hiring any marketing agency. Put all five to us on the call, or ask Daniela now.',
    answers: 'Why should I trust you?',
  },
  {
    id: 'who-runs-it',
    topic: 'trust',
    author: { kind: 'marcel' },
    media: { kind: 'text', kicker: 'Who’s actually running my account?', title: '*I am.*', body: 'Marcel, founder of Nexli. Not a junior, not a pod, not someone you meet once on the kickoff call.' },
    caption: faq('Who is actually running'),
  },
  {
    id: 'weekly',
    topic: 'trust',
    author: { kind: 'nexli' },
    media: { kind: 'text', kicker: 'How often will we talk?', title: 'Once a week, *in writing.*', body: 'What we did in your ad account and your business that week, and what it produced. A personal note, not a dashboard link.' },
    caption: faq('How often will we'),
  },
  {
    // The reel also says a $5,000 month "typically" brings about 10 booked
    // calls. It is labelled a hypothetical on screen; the caption leaves the
    // count out (no lead counts) and keeps to the commitment and the price.
    id: 'if-it-disappoints',
    topic: 'trust',
    author: { kind: 'daniela' },
    media: QUESTION_REELS.ifItDisappoints,
    caption: `What happens if the ads don’t work, and what are you actually committed to? Daniela works through a hypothetical month: ${usd(AGENCY_MIN_AD_BUDGET)} in ads, paid to Meta on your own card and separate from our fee, and the education that has owners understanding tax planning before they ever get on a call.\n\nThe commitment is a signed ${AGENCY_RETAINER_TERM_MONTHS}-month agreement. ${RENEWAL_TERMS} Why ${AGENCY_RETAINER_TERM_MONTHS} months: ads take time to build momentum, and an owner rarely hires for a high-ticket engagement after seeing one ad.\n\n${PERFORMANCE_SIMPLE_RULE} The full investment is worked out under “What is the full investment” in this library.\n\nNo guarantees. Be careful of anyone who offers one.`,
    answers: 'What if the ads don’t work?',
  },
  {
    id: 'its-a-risk',
    topic: 'trust',
    author: { kind: 'daniela' },
    media: clip(DANIELA_CHAPTERS.risk.clip, DANIELA_CHAPTERS.risk.end),
    caption: '“Yes, it’s a risk to get started.” Daniela on where you want the firm to be in 6 to 12 months, and what’s really holding it back.\n\nNo guarantees here, and be careful of anyone who offers one.',
    answers: 'What if it doesn’t work?',
  },
  {
    id: 'ask-daniela',
    topic: 'trust',
    author: { kind: 'nexli' },
    media: {
      kind: 'showcase',
      kicker: 'Candor',
      title: 'Ask what you’d *rather not ask us.*',
      device: 'phone',
      image: { kind: 'image', src: '/email/candor/candor.jpg', alt: 'Candor, where Daniela answers questions', ratio: 560 / 847 },
    },
    caption:
      'A question this feed didn’t answer? Ask Daniela, our AI assistant. She answers from what we publish, plainly, and tells you when she doesn’t know rather than guess.\n\nAsk her the one you’d rather not ask out loud, too.',
    cta: { label: 'Ask Daniela', href: '/candor' },
  },

  // ── Your call ───────────────────────────────────────────────────────────
  {
    id: 'call-prep',
    topic: 'call',
    author: { kind: 'marcel' },
    media: {
      kind: 'carousel',
      slides: [
        { kind: 'text', kicker: `Your ${VSL_CALL_NAME}`, title: `How to get the most from *${VSL_CALL_MINUTES} minutes.*`, body: 'Three things, and the call is about your firm instead of the basics.' },
        {
          kind: 'text',
          kicker: 'Step 1',
          title: 'Bring *your numbers.*',
          list: ['Your average engagement fee', 'What you spend on ads now, if anything', 'How many new clients you could take on this year'],
        },
        { kind: 'text', kicker: 'Step 2', title: 'Bring *whoever signs.*', body: 'If a partner has a say, have them on the call. Deciding twice takes twice as long.' },
        {
          kind: 'text',
          kicker: 'Step 3',
          title: 'Skip *the basics.*',
          body: 'Everything in this feed is covered. Bring the questions it didn’t answer, and we’ll spend the time on your firm and your goals.',
          tone: 'green',
        },
      ],
    },
    caption: 'No pitch on the call. You’ve seen the system, the math and the price. If it’s a fit, the only question left is when you’d like to start.',
    answers: 'What happens on the call?',
  },
  {
    // SEASONAL: the clip argues against waiting for January. Take it out of
    // the feed once January arrives; the written Candor answer stays live.
    id: 'january',
    topic: 'call',
    author: { kind: 'daniela' },
    media: clip(objection('january')),
    caption: '“The year is nearly over. Wouldn’t it make more sense to start in January?” Daniela’s answer, in under 30 seconds.',
    answers: 'Why not wait until January?',
  },
  {
    id: 'three-firms',
    topic: 'call',
    author: { kind: 'nexli' },
    media: {
      kind: 'text',
      kicker: 'Why we cap it',
      title: `${['Zero', 'One', 'Two', 'Three', 'Four', 'Five'][AGENCY_FIRM_SPOTS] ?? AGENCY_FIRM_SPOTS} firms *at a time.*`,
      body: 'Every build is ads written and produced, a qualifier configured and a calendar wired. Only a few can run at once, so your ads are never one of dozens.',
    },
    caption: `We take on ${AGENCY_FIRM_SPOTS} firms at a time. It’s a delivery limit, not a countdown: each build is ${AGENCY_LAUNCH_WINDOW} of work, and the campaigns after it are run by the same people.`,
  },
];

// ── The top of the feed, the same for everyone ─────────────────────────────
//
// Marcel, 2026-12-01, in his order: "1. Intro video 2. the stories 3. the
// questions that need to be answered 4. the pricing 5. the cold ads 'Ads
// don't work unless you do this' 6. the AI avatars, Daniela explaining it
// 7. the following videos after that." So: the welcome (above the circles
// and the call prep, so it is what they watch); the price carousel (it links
// to the full pricing on /booking-confirmed-b); the system built for them
// (website, portal, avatar, ads), one slide each, each linking to its part
// of /booking-confirmed-b, third since Marcel moved it up (2026-12-02: "the
// 3rd post should show the 'what you get' post"); Daniela's "Cold ads don't
// work unless you do this" (the show-up reel), fifth since the ads
// carousel (four AI avatars' ads, then Jasmine's polarizing one) moved up
// from last to fourth (2026-12-04: "Move it to 4 and move cold ads to 5");
// then Daniela on the AI avatars and the 30-avatar carousel.
// The ad-spend scenarios (best case, average, below average at the budget
// they pick) went in second, right after the welcome (2026-12-06: "I would
// preferably like the placement to be right after the intro video"), so
// the price is third, the system fourth, the ads carousel fifth and cold
// ads sixth. The scenarios and the price share one header, the investment
// question ("what would have to be true for it to make financial sense").
// Each run carries the question it answers, once
// (components/library/order.ts); everything after follows the prospect's
// questions.

export const FEED_LEAD = [
  'welcome',
  'ad-spend-scenarios',
  'the-price',
  'the-system',
  'ad-filers-not-planners',
  'show-up',
  'agencies-dont-want-this',
  'meet-the-avatars',
];

// ── The story circles ──────────────────────────────────────────────────────
//
// Four, and no more (Marcel, 2026-12-01: "we don't want to create too many
// options"): Start here, the price, the AI avatars (How it works and No
// filming in one circle) and What you get. Each opens where Marcel asked
// (2026-12-01): the price on the price carousel, its cards and all, then
// the videos about the money; the AI avatars on Daniela's "Ad agencies
// don't want you to see this"; What you get on the system carousel
// (website, portal, avatar, ads), each card with its link.

export const STORIES: LibraryStory[] = [
  { id: 'start', label: 'Start here', preview: 'welcome', topics: ['start'] },
  { id: 'price', label: 'The price', preview: 'diy', lead: ['the-price', 'the-math', 'if-it-disappoints'], topics: ['price'] },
  {
    id: 'avatars',
    label: 'The AI avatars',
    preview: 'meet-the-avatars',
    // The avatars, then the ads they front, then how the system works.
    lead: ['agencies-dont-want-this', 'no-camera', 'meet-the-avatars', 'ad-filers-not-planners', 'ad-thanksgiving', 'ad-overpaid'],
    topics: ['avatars', 'system'],
  },
  { id: 'build', label: 'What you get', preview: 'who-does-what', lead: ['the-system'], topics: ['build'] },
];

// ── The questions, by VSL ──────────────────────────────────────────────────
//
// The questions a prospect of each VSL has, then the ones every buyer has
// (Marcel, 2026-11-30). REORGANISED AROUND THE VIDEOS the same day: each
// question Marcel made a reel for is worded the way he titled the reel, and
// comes first in its group with the reel as its essential answer. Questions
// already answered by existing posts stay. The ones nothing answered
// (switching agencies, free-advice seekers, planning-ready, what an
// engagement delivers, explaining it to a partner) were dropped: Marcel
// isn't filming them. "How do you get them to show up?" is in 'shared'
// because he expects it to be the question every firm asks.
//
// `answers` holds the posts that answer a question, best first; the first
// is the essential one. An empty list hides the question.

export const QUESTION_GROUPS: QuestionGroup[] = [
  { id: 'agency', decision: 'Why should I choose Nexli instead of my current agency?', who: 'Asked most by firms already running ads' },
  { id: 'acquisition', decision: 'Why should we use paid acquisition at all?', who: 'Asked most by firms that grew on referrals' },
  {
    id: 'better-clients',
    decision: 'Can we improve our client mix without making the firm harder to run?',
    who: 'Asked most by firms after better clients',
  },
  { id: 'shared', decision: 'Can we trust this and responsibly move forward?', who: 'Asked by every firm before it signs' },
];

export const QUESTIONS: LibraryQuestion[] = [
  // ── Agency VSL ──────────────────────────────────────────────────────────
  {
    id: 'agency-breakdown',
    group: 'agency',
    text: 'We’re getting leads. Why aren’t we getting signed engagements?',
    answers: ['leads-not-engagements', 'nine-numbers', 'roas-calculator'],
  },
  {
    id: 'agency-pain-messaging',
    group: 'agency',
    text: 'Why does a pain-point ad work better than a regular callout to the people we target?',
    answers: ['pain-not-callout', 'ad-thanksgiving', 'creative-targets'],
  },
  {
    id: 'agency-video-testing',
    group: 'agency',
    text: 'How can you keep testing video ads without making me film, build a studio, or become an influencer?',
    answers: ['no-camera', 'agencies-dont-want-this', 'never-one-ad', 'meet-the-avatars'],
  },

  // ── Acquisition VSL ─────────────────────────────────────────────────────
  {
    id: 'acquisition-referrals',
    group: 'acquisition',
    // Marcel titled the reel "How do the leads from ads beat my referrals?".
    // The reel itself grants that referrals close better and shows how ad
    // leads arrive as warm as one, so the question says "close like", not "beat".
    text: 'How can leads from ads close like our referrals?',
    answers: ['warm-as-referrals', 'referrals'],
  },
  {
    id: 'acquisition-ad-to-client',
    group: 'acquisition',
    text: 'Why would a serious business owner hire us from an ad?',
    answers: ['hire-from-an-ad', 'ad-tier-list', 'ad-thanksgiving'],
  },
  {
    id: 'acquisition-journey',
    group: 'acquisition',
    text: 'What exactly happens between someone seeing our ad and becoming a planning client?',
    answers: ['website', 'portal'],
  },

  // ── Better Clients VSL ──────────────────────────────────────────────────
  {
    id: 'better-clients-right-clients',
    group: 'better-clients',
    text: 'How do we make sure the right clients come in from the ads?',
    answers: ['right-clients', 'creative-targets'],
  },
  {
    id: 'better-clients-planning-offer',
    group: 'better-clients',
    text: 'Why build a planning offer instead of just raising our compliance fees?',
    answers: ['tax-planning-first'],
  },
  {
    id: 'better-clients-partner-work',
    group: 'better-clients',
    text: 'How do we know a higher-fee client improves the firm instead of creating more partner work?',
    answers: ['capacity'],
  },

  // ── Every buyer ─────────────────────────────────────────────────────────
  {
    id: 'show-up',
    group: 'shared',
    text: 'How do you get prospects to actually show up to the calls?',
    answers: ['show-up'],
  },
  {
    id: 'ad-content',
    group: 'shared',
    // Marcel, 2026-12-01, with an example creative made to answer it. Every
    // buyer wonders what their ads will look like, so it's on everyone's
    // checklist. The ads carousel ticks it (it's first; Jasmine's ad is its
    // last slide since 2026-12-04). At the top of the feed its header sits
    // over the ads carousel, fourth; Daniela on the AI avatars and the
    // avatar carousel, which also answer it, come after "Cold ads don't
    // work unless you do this", without a header of their own (a question's
    // header shows once, components/library/order.ts).
    text: 'What type of content would you be creating for the ads?',
    answers: ['ad-filers-not-planners', 'agencies-dont-want-this', 'meet-the-avatars'],
  },
  {
    id: 'workload',
    group: 'shared',
    text: 'What will Nexli handle, and what still falls on our team?',
    answers: ['who-does-what', 'included', 'first-21-days', 'who-runs-it', 'weekly'],
  },
  {
    id: 'investment',
    group: 'shared',
    text: 'What is the full investment, and what would have to be true for it to make financial sense for our firm?',
    // The price carousel leads and ticks it. The ad-spend scenarios, just
    // above it at the top of the feed (FEED_LEAD), answer the second half,
    // so the question's header sits over both. The rest show under this
    // question further down.
    answers: ['the-price', 'ad-spend-scenarios', 'the-math', 'see-the-math', 'price-built'],
  },
  {
    id: 'downside',
    group: 'shared',
    text: 'What happens if results disappoint, and what are we actually committed to?',
    // Daniela's reel for it (2026-11-30) leads and ticks it.
    answers: ['if-it-disappoints', 'its-a-risk', 'what-you-own'],
  },
  {
    id: 'inspect',
    group: 'shared',
    // Reworded by Marcel (2026-11-30); it used to ask what a firm could
    // inspect without client testimonials. Daniela's reel made for it
    // (re-cut so the $10,000 is credited against the 10%) leads and ticks
    // it. Her shorter Candor "burned" clip makes the same point, so it no
    // longer sits under this question; it stays in Trust.
    text: 'I’ve been burned by an agency before. How do I know you’re going to actually deliver?',
    answers: ['will-you-deliver', 'five-questions'],
  },
  {
    id: 'wait',
    group: 'shared',
    // Marcel, 2026-12-02, with Daniela's reel made for it. Last of the
    // shared questions: it's the "why now" once everything else is answered.
    text: 'Should I wait until tax season is over to invest?',
    answers: ['wait-for-tax-season'],
  },
];

// ── Lookups ────────────────────────────────────────────────────────────────

export const postsIn = (topic: TopicId) => POSTS.filter((p) => p.topic === topic);

/**
 * Checked once, at load: every topic has posts, ids are unique, and every
 * question is in a known group and points only at posts that exist.
 */
for (const t of TOPICS) {
  if (!POSTS.some((p) => p.topic === t.id)) throw new Error(`education-library: topic "${t.id}" has no posts`);
}
{
  const byId = new Map(POSTS.map((p) => [p.id, p]));
  const hasVideo = (p: LibraryPost) => (p.media.kind === 'carousel' ? p.media.slides : [p.media]).some((s) => s.kind === 'video');
  for (const id of FEED_LEAD) if (!byId.has(id)) throw new Error(`education-library: FEED_LEAD names unknown post "${id}"`);
  // A ?play= link opens on playSlide, so it must be one of the carousel's videos.
  for (const p of POSTS) {
    if (p.playSlide === undefined) continue;
    const s = p.media.kind === 'carousel' ? p.media.slides[p.playSlide] : undefined;
    if (s?.kind !== 'video') throw new Error(`education-library: post "${p.id}" playSlide ${p.playSlide} is not one of its videos`);
  }
  // A circle plays its preview, so the preview must be one of its videos.
  for (const s of STORIES) {
    for (const id of s.lead ?? []) {
      if (!byId.has(id)) throw new Error(`education-library: story "${s.id}" leads with unknown post "${id}"`);
    }
    const pv = byId.get(s.preview);
    if (!pv || !hasVideo(pv) || !((s.lead ?? []).includes(pv.id) || s.topics.includes(pv.topic))) {
      throw new Error(`education-library: story "${s.id}" preview "${s.preview}" is not one of its videos`);
    }
  }
}
if (new Set(POSTS.map((p) => p.id)).size !== POSTS.length) throw new Error('education-library: duplicate post id');
if (new Set(QUESTIONS.map((q) => q.id)).size !== QUESTIONS.length) throw new Error('education-library: duplicate question id');
{
  const postIds = new Set(POSTS.map((p) => p.id));
  for (const q of QUESTIONS) {
    if (!QUESTION_GROUPS.some((g) => g.id === q.group)) throw new Error(`education-library: question "${q.id}" has an unknown group`);
    for (const id of q.answers) {
      if (!postIds.has(id)) throw new Error(`education-library: question "${q.id}" answers with unknown post "${id}"`);
    }
  }
}
