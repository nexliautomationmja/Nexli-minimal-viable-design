// ---------------------------------------------------------------------------
// The booked objection emails: 16 between booking and the call, three a
// day, starting 24 hours after booking (Marcel, 2026-12-01: four a day at
// first, then three "to be safe" for deliverability). They replace the
// Booked Nurture series (email-templates/booked-nurture). The goal is to keep
// the call so top of mind that the prospect has no reason not to show up.
//
// ONE OBJECTION PER EMAIL. The subject is the objection itself, in the
// owner's words. The email links to the one library video that answers it,
// through the contact's own resume link (`{{contact.resume_url}}&play=<id>`).
// That signs them in, so the visit is recorded for the portal, and opens the
// video in the library's Stories player (app/api/advisory-pricing/resume,
// LibraryFeed's ?play=). Its preview leads the email: a few seconds of the
// video with the play button drawn on (previews.ts).
//
// THE ORDER IS THE PRIORITY. The four themes (will ads work for my firm,
// the money, what it takes from me, trust) rotate, most pressing first, so
// any run of emails in a row covers different doubts. The sequence stops on
// the call day, and most calls come before all 16 have gone, so the ones a
// prospect is likeliest to need come first.
//
// SENT AS DANIELA (Marcel, 2026-12-01: "make it as if they're coming from
// Daniela"). GHL's sender name is hers, and the copy is in her voice. She is
// Nexli's AI presenter, not a person, and the emails never pretend
// otherwise: every one is signed "Daniela, Nexli's AI presenter", and email 1
// introduces her as AI. She is the same kind of AI presenter a firm's ads
// would use, which the copy turns into proof (emails 3, 11, 13 and 16).
// Marcel is the real person: he runs the account and he takes the call, so
// it is "your call with Marcel", never "our call".
//
// THE COPY FOLLOWS THE LIBRARY'S RULES (lib/education-library's header):
// every claim here is one the video's own post or lib/agency-offer already
// makes. No guarantees, no lead counts, never "10% of revenue", $15,000 is
// the floor of $15,000 to $55,000, creative refreshed "typically every 7 to
// 14 days", avatars are AI-generated and cast by Nexli, Daniela is named as
// AI, Marcel runs the account. The price figures are read from lib/agency-offer, never typed.
//
// Build: npx tsx scripts/booked-objections/previews.ts (the GIFs, into
// public/email/objections/), then npx tsx scripts/booked-objections/emails.ts
// (the HTML, into email-templates/booked-objections/).
// ---------------------------------------------------------------------------
import {
  AGENCY_ENGAGEMENT_HIGH,
  AGENCY_ENGAGEMENT_LOW,
  AGENCY_MIN_AD_BUDGET,
  AGENCY_PERFORMANCE_PERCENT,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RETAINER_TERM_MONTHS,
  PERFORMANCE_SIMPLE_RULE,
  usd,
} from '@/lib/agency-offer';

export type Theme = 'ads' | 'money' | 'effort' | 'trust';

export interface ObjectionEmail {
  /** The library post whose video answers it (lib/education-library POSTS). */
  post: string;
  theme: Theme;
  /** The objection, in the owner's words. Also the email's headline. */
  subject: string;
  /** The inbox preview line. */
  preheader: string;
  /** The body, after "Hi {{contact.first_name}},". Plain text; entities are added on build. */
  body: string[];
  /** The line above the button. */
  lead: string;
  /** The button. */
  button: string;
}

/** In send order: day 1 is 1–4, day 2 is 5–8, and so on. */
export const SERIES: ObjectionEmail[] = [
  // ── Round 1: one of each theme ──────────────────────────────────────
  {
    post: 'referrals',
    theme: 'ads',
    subject: 'Referrals work fine for me',
    preheader: 'They do. Here’s the one thing they can’t do for your firm.',
    body: [
      'I’m Daniela, Nexli’s AI presenter. You may have met me in your pre-call library. Between now and your call with Marcel, I’ll send you the questions owners usually ask before they decide, one at a time, each with a short answer.',
      'Here’s the first. Most owners say it before anything else, and they’re right. Referrals are the best clients you’ll ever get. They arrive already trusting you, because someone they trust explained how you work.',
      'The catch is that you can’t turn them up. You can’t decide you want more planning clients next quarter and ask your referrals to send them.',
      'So why would a firm that runs on referrals pay for ads at all? I answer it in under 30 seconds.',
    ],
    lead: 'The answer most owners don’t expect.',
    button: 'Watch my answer',
  },
  {
    post: 'the-price',
    theme: 'money',
    subject: 'What does it cost?',
    preheader: `${usd(AGENCY_RETAINER_MONTHLY)} a month, no setup fee. And the ${AGENCY_PERFORMANCE_PERCENT} isn’t what it sounds like.`,
    body: [
      `The straight answer, before your call: ${usd(AGENCY_RETAINER_MONTHLY)} a month, with no setup fee, ${AGENCY_RETAINER_TERM_MONTHS} months at a time. Your ad budget is separate: at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, paid straight to Meta on your own card. It never passes through us.`,
      `Then there’s the ${AGENCY_PERFORMANCE_PERCENT} performance pay, which is not ${AGENCY_PERFORMANCE_PERCENT} of your revenue and not ${AGENCY_PERFORMANCE_PERCENT} of every sale. ${PERFORMANCE_SIMPLE_RULE}`,
      'The price carousel in your library works it out on a quiet month and a big one, in five slides.',
    ],
    lead: 'Every number, on five slides.',
    button: 'See the price',
  },
  {
    post: 'agencies-dont-want-this',
    theme: 'effort',
    subject: 'Do I have to be on camera?',
    preheader: 'No. Not once.',
    body: [
      'No. Most agencies need you recording video after video while you run your firm, so their ads have something to run. When the filming slips, so do the ads.',
      'We cast an AI-generated presenter for your firm instead, and it fronts every ad. We write the scripts, make the ads and refresh the creative, typically every 7 to 14 days. Nobody at your firm goes on camera.',
      'I’m one of them: AI-generated, the same kind of presenter your ads would use. So you can judge for yourself how one comes across.',
    ],
    lead: 'See how an AI presenter comes across.',
    button: 'Watch my answer',
  },
  {
    post: 'burned',
    theme: 'trust',
    subject: 'I’ve been burned by an agency before',
    preheader: 'Then you should be skeptical of us too.',
    body: [
      'A lot of the owners Marcel speaks with have been. Big promises, a monthly invoice, and no clear answer about where the money went.',
      'So don’t take anyone’s word for it. Every week you get a written update: what we did, where the budget went and what it produced, so you can hold us to it. And Marcel, our founder, runs your account himself, not a junior you meet once on the kickoff call.',
      'If this is the doubt in the back of your mind, watch my answer before anything else.',
    ],
    lead: 'Twenty seconds, straight to the point.',
    button: 'Watch my answer',
  },

  // ── Round 2: one of each theme ──────────────────────────────────────
  {
    post: 'hire-from-an-ad',
    theme: 'ads',
    subject: 'Would a serious owner really hire a CPA from an ad?',
    preheader: 'Rarely from the ad alone. That’s the point.',
    body: [
      'It’s a fair doubt. Most firms believe serious owners only come through referrals, and that social ads bring bargain hunters. But those owners scroll Facebook and Instagram like everyone else.',
      'An owner rarely signs on the strength of an ad alone. The ad opens the door, and the funnel behind it earns the trust: a website that positions you as the planning firm, not a drop-off for returns, and a qualifier that screens owners before they reach your calendar.',
    ],
    lead: 'How an ad turns into a planning client.',
    button: 'Watch my answer',
  },
  {
    post: 'the-math',
    theme: 'money',
    subject: 'Will ads make money for my firm?',
    preheader: 'The math, in half a minute.',
    body: [
      `A booked call typically runs $150 to $250 with winning creatives, so ${usd(AGENCY_MIN_AD_BUDGET)} a month in ads is roughly 20 to 33 booked calls. Tax planning engagements usually land between ${usd(AGENCY_ENGAGEMENT_LOW)} and ${usd(AGENCY_ENGAGEMENT_HIGH)}.`,
      'That’s the whole case in two numbers: what a booked call costs, and what one signed plan is worth.',
      'These are examples, not promises. On your call, Marcel runs them with your own fees.',
    ],
    lead: 'The math, in half a minute.',
    button: 'Watch my answer',
  },
  {
    post: 'who-does-what',
    theme: 'effort',
    subject: 'Won’t this mean more work for my team?',
    preheader: 'Here’s exactly how the work splits.',
    body: [
      'A lot of agencies hand you a to-do list: record videos, write emails, chase leads. That’s a second job.',
      'Our end: the ads, with nobody at your firm on camera; the website, the funnel and the qualifier; follow-up for everyone who doesn’t book; the client portal; and a report every week.',
      'Your end: deliver the planning, pay Meta directly on your own card, and show up to the calls.',
    ],
    lead: 'Who does what, in under a minute.',
    button: 'Watch my answer',
  },
  {
    post: 'if-it-disappoints',
    theme: 'trust',
    subject: 'What if the ads don’t work?',
    preheader: 'What you’d actually be committed to, in plain terms.',
    body: [
      'Nobody can promise you results, and be careful of anyone who does. So here’s what you’d actually be committed to.',
      `A signed ${AGENCY_RETAINER_TERM_MONTHS}-month agreement. After the first ${AGENCY_RETAINER_TERM_MONTHS} months it renews for another ${AGENCY_RETAINER_TERM_MONTHS} unless you cancel before the term ends. Why ${AGENCY_RETAINER_TERM_MONTHS} months: ads take time to build momentum, and an owner rarely hires for a high-ticket engagement after seeing one ad.`,
      `I work through a hypothetical month at ${usd(AGENCY_MIN_AD_BUDGET)} in ads, start to finish.`,
    ],
    lead: 'A hypothetical month, worked through.',
    button: 'Watch my answer',
  },

  // ── Round 3: one of each theme ──────────────────────────────────────
  {
    post: 'right-clients',
    theme: 'ads',
    subject: 'How do we keep the wrong clients out?',
    preheader: 'Every piece of the funnel filters.',
    body: [
      'Most firms worry that ads will fill the calendar with people shopping for the cheapest return in town. Callout ads tend to do exactly that: nobody wants to be yelled at, and the owners you actually want rarely stop for it.',
      `What usually works is describing what the right owner is going through, like writing the IRS a seven-figure check. Then every piece filters: the message, the qualifying questions, the copy, the presenter and the ad itself, all built for owners who can afford ${usd(AGENCY_ENGAGEMENT_LOW)} to ${usd(AGENCY_ENGAGEMENT_HIGH)} in planning.`,
    ],
    lead: 'How the right owners find you, and the wrong ones don’t.',
    button: 'Watch my answer',
  },
  {
    post: 'diy',
    theme: 'money',
    subject: 'Can’t I just do this myself?',
    preheader: 'You could. Here’s what it would take.',
    body: [
      'You could, or hand it to someone in the office. Plenty of owners have thought about it.',
      'Running the ads is one piece. Behind them sit the creative, refreshed typically every 7 to 14 days; the website, the funnel and the qualifier; the follow-up for everyone who doesn’t book; and a pre-call library like yours. Each piece has to be built, then run every week.',
    ],
    lead: 'My answer, in twenty seconds.',
    button: 'Watch my answer',
  },
  {
    post: 'ad-filers-not-planners',
    theme: 'effort',
    subject: 'What would the ads actually say?',
    preheader: 'Here’s one. It’s polarizing on purpose.',
    body: [
      'Here’s an example of the content we’d make for your ads. It opens: “Here’s the tax code. Look how big this thing is. Do you think your CPA is using all of it to keep more of your money legally?”',
      'It names strategies most high earners have never heard from their CPA, then says the uncomfortable part out loud: a lot of firms are filers, not planners. It’s written for the owner paying six or seven figures in taxes, not the one shopping for the cheapest return.',
      'The presenter is Jasmine, an AI avatar like me, so nobody at your firm films a thing. Your ads are written for your firm.',
    ],
    lead: 'A real example of the content we make.',
    button: 'Watch the ad',
  },
  {
    post: 'will-you-deliver',
    theme: 'trust',
    subject: 'How do I know you’ll actually deliver?',
    preheader: 'Don’t judge us on promises. Judge the process.',
    body: [
      'You shouldn’t take it on faith. So don’t judge us on promises. Judge the process: the ad, the booking and everything since, these emails included. What we’re doing for you right now is what we’d do for your firm’s prospects.',
      `Nobody should decide on ${usd(AGENCY_RETAINER_MONTHLY)} a month off one ad, so you get the time and the content to decide first. Your prospects get the same journey.`,
    ],
    lead: 'What a past agency probably never did for you.',
    button: 'Watch my answer',
  },

  // ── Round 4: one of each theme ──────────────────────────────────────
  {
    post: 'warm-as-referrals',
    theme: 'ads',
    subject: 'Referrals close better than ads',
    preheader: 'Of course they do. Here’s why, and what we do about it.',
    body: [
      'Of course they do. A friend already explained how your firm works before they ever called you.',
      'Most ad funnels send owners into a call with no idea what they’re walking into. We do that explaining for you: short videos from an AI presenter like me, sent by email and text right up to the call. So the owners your ads bring arrive understanding how you work, the way a referral does.',
      'If that sounds familiar, it’s because it’s what you’ve been getting from me.',
    ],
    lead: 'How ad leads arrive warm.',
    button: 'Watch my answer',
  },
  {
    post: 'leads-not-engagements',
    theme: 'money',
    subject: 'We get leads. Why don’t they sign?',
    preheader: 'More leads usually aren’t the fix.',
    body: [
      'If your ads bring in leads but not enough signed planning engagements, more leads usually aren’t the fix. The leak is the gap between a lead and an engagement.',
      'Most ads are tuned for cheap form fills. We optimize for booked calls and owners who show up, and the weekly report shows the cost per lead, per booked call, per show-up and per new client, so you see which stage leaks instead of guessing.',
      'Before your call, pull your numbers: leads, booked calls, show-ups and signed clients. Marcel will find your gap with you.',
    ],
    lead: 'Where the leak usually is.',
    button: 'Watch my answer',
  },
  {
    post: 'capacity',
    theme: 'effort',
    subject: 'What if I can’t handle the volume?',
    preheader: 'The best problem a firm can have.',
    body: [
      'Some owners worry about the opposite of everyone else: what if this works and the firm can’t service the clients it brings in?',
      'It’s the best problem a firm can have, and it’s planned for. The pace is set on your call with Marcel to your firm’s capacity for planning work, and campaigns can be turned up or down as they go.',
    ],
    lead: 'My answer, in twenty seconds.',
    button: 'Watch my answer',
  },
  {
    post: 'show-up',
    theme: 'trust',
    subject: 'How do you get them to actually show up?',
    preheader: 'You’ve been on the receiving end of it for days.',
    body: [
      'When someone books a call, they aren’t sold yet. A reminder text tells them what time it is. It doesn’t give them a single reason to show up.',
      'The window between booking and the call is where the prospect is actually won. So we fill it: short videos on who you are, how you work and the questions they really have, sent by email and text right up to the call.',
      'You’ve had exactly that from me these past few days. It’s what your prospects would get from you, with a presenter cast for your firm.',
    ],
    lead: 'The strategy you’ve been watching work.',
    button: 'Watch my answer',
  },
];
