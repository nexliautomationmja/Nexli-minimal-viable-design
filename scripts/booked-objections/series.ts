// ---------------------------------------------------------------------------
// The booked objection emails: 28 between booking and the call, three a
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
// the call day, and most calls come before all of them have gone, so the
// ones a prospect is likeliest to need come first. 17-26 were added later
// (Marcel, 2026-12-01: "10 more ... the videos or even some of the
// carousels"), after the first 16, so those keep their numbers. So were 6b,
// a second answer to email 6's question (Marcel: "add another for email
// 6"), and 2b, how the system works (2026-12-02): an `insert` sends in its
// place in this list but is numbered after the email before it, so no
// other file is renumbered.
//
// NOT EVERY ANSWER IS A VIDEO. A carousel or a card works too: its preview
// is its slides, screenshotted from the library (previews.ts), and its link
// scrolls the library to it. Give those a `pill` and a `watch` line.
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
  AGENCY_LAUNCH_DAYS_MAX,
  AGENCY_LAUNCH_OUTSIDE,
  AGENCY_LAUNCH_WINDOW,
  AGENCY_MIN_AD_BUDGET,
  AGENCY_PERFORMANCE_PERCENT,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RETAINER_TERM_MONTHS,
  PERFORMANCE_SIMPLE_RULE,
  usd,
  AGENCY_FINAL_PAYMENT_ORDINAL,
  AGENCY_MAINTENANCE_MONTHLY,
  AGENCY_RENEWAL_NOTICE_DAYS,
} from '@/lib/agency-offer';
import { AD_SPEND, MONTHLY_TOTAL, PLAN_FEE, SCENARIOS, chain, times } from '@/lib/see-the-math';

/** See the Math's three scenarios, one line each, as its library card's caption gives them. */
const SCENARIO_LINES = SCENARIOS.map((s) => {
  const c = chain(s);
  return `${s.label}: ${c.bookedCalls} booked calls, ${c.callsHeld} held, ${c.clients} new clients. ${usd(c.newFees)} in new fees, ${times(c.multiple)} the whole monthly bill.`;
});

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
  /** A carousel or card only: the label on its preview (plain ASCII, it is drawn on the GIF). */
  pill?: string;
  /** A carousel or card only: the link text under the preview. */
  watch?: string;
  /** Added between two others: numbered after the one before it (6b), so no file is renumbered. */
  insert?: boolean;
  /** The preview GIF's name when it isn't the post id. A new name also makes GHL fetch it afresh. */
  preview?: string;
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
    pill: 'THE PRICE',
    watch: 'Swipe through the price',
  },
  {
    // 2b (Marcel, 2026-12-02: "the how it works as an email"): the system
    // carousel (website, portal, AI avatar, ads), sent right after the
    // price, as it sits right after the price in the library. Email 18
    // answers "What exactly am I paying for?" with the list; this one walks
    // through how the pieces work for a new client, in the order they meet
    // them.
    post: 'the-system',
    theme: 'ads',
    insert: true,
    subject: 'How does this actually work?',
    preheader: 'The whole system, in the order a new client meets it.',
    body: [
      'Most owners can picture an ad. Fewer can picture everything between someone seeing it and signing with your firm. So here’s the whole system, in the order a new client meets it.',
      'Your ads come first: several angles at once, fronted by your firm’s own AI avatar, so nobody at your firm films a thing. The spend goes to whichever angle is bringing in calls, and the creative is refreshed typically every 7 to 14 days.',
      'The owners they reach land on your website, on your own domain, where a qualifier screens them before they reach your calendar. Once they book, they get a library like the one you’re in. And once they’re a client, your branded client portal is where they sign, upload their documents and pay.',
      'Each slide in your library links to its part, so you can click through the website and try the portal yourself before your call.',
    ],
    lead: 'The whole system, in four slides.',
    button: 'See how it works',
    pill: 'HOW IT WORKS',
    watch: 'Swipe through it',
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
    // 6b: email 6's question again, answered with the scenarios.
    post: 'see-the-math',
    theme: 'money',
    insert: true,
    subject: `Is ${usd(AGENCY_RETAINER_MONTHLY)} a month worth it?`,
    preheader: `What ${usd(AD_SPEND)} a month in ads can turn into, worked out three ways.`,
    body: [
      `Fair question. The whole monthly bill is our fee and your ads: ${usd(MONTHLY_TOTAL)}. So here’s what ${usd(AD_SPEND)} a month in ads can turn into, from one ${usd(PLAN_FEE)} plan per client, with every step rounded down.`,
      ...SCENARIO_LINES,
      'These are examples, not promises, and every assumption is written down. On your call, Marcel runs them with your own fees.',
    ],
    lead: 'Three scenarios, every assumption shown.',
    button: 'See the math',
    pill: 'THE MATH',
    watch: 'See the scenarios',
    // The math page's scenario table, each scenario lit in turn (previews.ts
    // mathPreview): the card alone is a still.
    preview: 'see-the-math-scenarios',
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
      `A signed ${AGENCY_RETAINER_TERM_MONTHS}-month agreement, with no early cancellation. After the first ${AGENCY_RETAINER_TERM_MONTHS} months it renews for another ${AGENCY_RETAINER_TERM_MONTHS} unless you give notice at least ${AGENCY_RENEWAL_NOTICE_DAYS} days before the term ends. Why ${AGENCY_RETAINER_TERM_MONTHS} months: ads take time to build momentum, and an owner rarely hires for a high-ticket engagement after seeing one ad.`,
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

  // ── 17–26, added later: one of each theme per round again ──────────────
  {
    post: 'never-one-ad',
    theme: 'ads',
    subject: 'What happens when an ad stops working?',
    preheader: 'One perfect ad is a guess. Several at once is a test.',
    body: [
      'Every ad wears out. One that runs for months gets tired, and tired ads get expensive.',
      'So we never run just one. Several angles run at once: the ones bringing in calls get more of the budget, new ones are tested against them, and what isn’t working is paused, with the reason in your weekly update. The creative is refreshed typically every 7 to 14 days.',
      'And you never write a script or film a frame.',
    ],
    lead: 'A month inside the account, in four slides.',
    button: 'See how it works',
    pill: 'HOW WE RUN ADS',
    watch: 'Swipe through it',
  },
  {
    post: 'included',
    theme: 'money',
    subject: 'What exactly am I paying for?',
    preheader: 'Everything, for one monthly fee. Here’s the list.',
    body: [
      'Everything, for one monthly fee, with no setup fee. We don’t sell the pieces separately, because they don’t work separately.',
      'Built for you: a custom website on your own domain, your branded client portal, engagement letters with legally binding e-signature, tax organizers that chase the documents, and invoicing with online payments.',
      'Run for you: secure client messaging, AI automations for intake, follow-up and reminders, your own AI avatar, ad creative refreshed typically every 7 to 14 days, and the Meta campaigns, built, run and reported on.',
    ],
    lead: 'The whole list, in three slides.',
    button: 'See what’s included',
    pill: 'WHAT YOU GET',
    watch: 'Swipe through it',
  },
  {
    post: 'first-21-days',
    theme: 'effort',
    subject: 'How long until it’s up and running?',
    preheader: `${AGENCY_LAUNCH_WINDOW}. Here’s what happens when.`,
    body: [
      `${AGENCY_LAUNCH_WINDOW}. On day 0 you sign and pay the first month, ${usd(AGENCY_RETAINER_MONTHLY)}, with no setup fee. On days 1 to 3 we collect your logo, bios, services, ad account and domain. That’s the only part that needs you.`,
      `By day ${AGENCY_LAUNCH_DAYS_MAX}, everything is live: the website, the client portal, the funnel, the automations, the texting registration and invoicing. Then the campaigns run, and a report every week shows you the pace.`,
      `The variable is how fast your assets come back (${AGENCY_LAUNCH_OUTSIDE} if they’re slow), plus Meta’s and the phone carriers’ own reviews, which nobody controls.`,
    ],
    lead: `The first ${AGENCY_LAUNCH_DAYS_MAX} days, step by step.`,
    button: 'See the timeline',
    pill: `THE FIRST ${AGENCY_LAUNCH_DAYS_MAX} DAYS`,
    watch: 'Swipe through it',
  },
  {
    post: 'what-you-own',
    theme: 'trust',
    subject: 'What do I keep if we part ways?',
    // Marcel, 2026-12-09 (the new letter): what we build is theirs once the
    // six months are paid, and the Maintenance Plan after. No prepay here.
    preheader: 'All but the ad creative, once the six months are paid.',
    body: [
      `Your domain, your content, your ad account and your client data are always yours. The website, the client portal, the funnel and the automations we build become yours once your ${AGENCY_RETAINER_TERM_MONTHS}-month term is paid, with your ${AGENCY_FINAL_PAYMENT_ORDINAL} monthly payment. Until then they’re ours, and yours to use while we work together. You pay your hosting provider directly, so none of it sits on our bill.`,
      'The ad creative we make for your campaigns, the videos and images, stays ours. What the monthly pays for is the work: keeping the system maintained, changing it as it needs it, and running the campaigns. If you leave, that work stops.',
      `Then you choose. Keep the system running on our platform, with your website maintained, on the Maintenance Plan: ${usd(AGENCY_MAINTENANCE_MONTHLY)} a month plus usage, month to month. Or let it stop, and take your data and a full copy of your website with you.`,
    ],
    lead: 'What’s yours, in one card.',
    button: 'See what you own',
    pill: 'WHAT YOU OWN',
    watch: 'Read it in your library',
  },
  {
    post: 'creative-targets',
    theme: 'ads',
    subject: 'How do the ads find the right people?',
    preheader: 'The creative does the targeting.',
    body: [
      'The creative does the targeting. The video, the photo and the copy underneath tell Meta who an ad is for, and Meta puts it in front of them.',
      'Meta’s Andromeda update tends to favor advertisers who feed it lots of fresh creative, so yours is refreshed typically every 7 to 14 days, depending on performance.',
    ],
    lead: 'How Meta decides who sees your ads.',
    button: 'Watch my answer',
  },
  {
    post: 'tax-planning-first',
    theme: 'money',
    subject: 'Why not just raise our fees?',
    preheader: 'A planning client is worth far more than a returns client.',
    body: [
      'Going from $1 million to $10 million is often easier than going from zero to $1 million. If your firm has flatlined, it’s rarely a talent problem. It’s a system problem.',
      'That’s why the system leads with tax planning as your acquisition strategy, not one more service on the menu. A planning client is worth far more than a returns client, and usually stays for bookkeeping and payroll too.',
    ],
    lead: 'Why the system starts with tax planning.',
    button: 'Watch my answer',
  },
  {
    post: 'call-prep',
    theme: 'effort',
    subject: 'Is the call just a sales pitch?',
    preheader: 'No pitch. Here’s how to get the most from it.',
    body: [
      'No pitch. By the time you’re on with Marcel, you’ve seen the system, the math and the price. If it’s a fit, the only question left is when you’d like to start.',
      'Three things make the call about your firm instead of the basics. Bring your numbers: your average engagement fee, what you spend on ads now, and how many new clients you could take on this year. Bring whoever signs. And bring the questions your library didn’t answer.',
    ],
    lead: 'How to get the most from your call.',
    button: 'See the call prep',
    pill: 'YOUR CALL',
    watch: 'Swipe through it',
  },
  {
    post: 'security',
    theme: 'trust',
    subject: 'Is my clients’ data safe?',
    preheader: 'Encrypted at rest. Encrypted in transit.',
    body: [
      'In the client portal, documents are encrypted with AES-256 at rest and TLS in transit, the same standard banks use. It’s built to the GLBA/FTC Safeguards and IRS Publication 4557 requirements for tax professionals, and access is per client, so one of your clients can never see another one.',
      'What that doesn’t mean: we’re not your compliance department. Your WISP, your retention policy and who on your team gets access are yours to set, and we build around whatever you already have.',
    ],
    lead: 'How your clients’ data is protected.',
    button: 'See the details',
    pill: 'CLIENT DATA',
    watch: 'Read it in your library',
  },
  {
    post: 'own-avatar',
    theme: 'ads',
    subject: 'Won’t I look like every other firm?',
    preheader: 'Not with a face no other client’s ads use.',
    body: [
      'Most agencies run the same ads for every client: same people, same ad, a different firm’s name on it. Firms that look the same get priced the same.',
      'Your firm gets its own AI avatar instead. While you’re a client, no other client’s ads use it. We cast it from your firm, your market and the clients you want, because who appears in an ad changes who Meta shows it to.',
      'Like me, every avatar is AI-generated, and nobody at your firm films anything.',
    ],
    lead: 'Why your firm gets its own face.',
    button: 'See why',
    pill: 'YOUR AVATAR',
    watch: 'Swipe through it',
  },
  {
    post: 'its-a-risk',
    theme: 'trust',
    subject: 'It feels like a big risk',
    preheader: 'It is. Here’s a better way to weigh it.',
    body: [
      'It is a risk to get started, and I won’t pretend otherwise. There are no guarantees here, and be careful of anyone who offers one.',
      'The better question is where you want the firm to be in 6 to 12 months, and what’s really holding it back. That’s what my answer is about.',
      'Bring your answer to your call with Marcel.',
    ],
    lead: 'Where do you want the firm in a year?',
    button: 'Watch my answer',
  },
];
