// ---------------------------------------------------------------------------
// The eight answers on /booking-confirmed-b.
//
// A plain module, not JSX, for one reason: scripts/generate-faq-audio.ts
// imports THIS file to render Daniela's recordings. The words she says and
// the words on screen come from the same string, so they cannot drift —
// edit an answer here and the next run of the script re-voices it.
// ---------------------------------------------------------------------------

import type { FaqItem } from '@/components/booking/DanielaFaq';
import {
  AGENCY_ENGAGEMENT_HIGH,
  AGENCY_ENGAGEMENT_LOW,
  AGENCY_LAUNCH_OUTSIDE,
  AGENCY_LAUNCH_WINDOW,
  AGENCY_MIN_AD_BUDGET,
  AGENCY_PERFORMANCE_PERCENT,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RENEWAL_NOTICE_DAYS,
  AGENCY_RETAINER_TERM_MONTHS,
  MAINTENANCE_PLAN_TERMS,
  NO_EARLY_CANCELLATION,
  OWNERSHIP_TERMS,
  PERFORMANCE_PLAIN,
  usd,
} from '@/lib/agency-offer';

/**
 * Daniela answers these, in her voice AND in writing — the words on screen
 * are the words she is saying. Pressing play is an option, never a toll:
 * a prospect skimming on a phone in a car park gets the whole answer, and
 * one who plays it gets to follow along.
 *
 * THE `answer` STRING IS THE SCRIPT. The mp3s under public/audio/faq/ were
 * rendered from these exact strings by scripts/generate-faq-audio.ts, so
 * editing an answer here puts the page out of sync with the voice until you
 * re-run it:
 *
 *     npx tsx scripts/generate-faq-audio.ts --force --only b-pricing
 *
 * OUTSTANDING: the pricing answer still ends "because it depends on what
 * you already have". That clause was removed everywhere else on
 * 2026-10-20 — the pricing card, the confirmation email and the SEO
 * answer in lib/site.ts — because it read as a reason the fee might vary
 * and invited a firm to negotiate down from a number nobody had said
 * yet. It is one build, and almost nobody arrives with any of it in
 * place.
 *
 * RESOLVED 2026-11-04, though not the way this note first prescribed.
 * The clause is now gone from the written answer, and b-pricing is the
 * one item with no `audio` — because /candor answers the same question
 * live and two surfaces contradicting each other about money is worse
 * than one question having no player. The key still returns 401, so
 * re-rendering remains blocked; see the note on the item itself for how
 * to restore the clip once that is fixed.
 *
 * Dropping `audio` from an item is safe — it falls back to her written
 * reply with no player, and the layout is identical either way.
 *
 * Page A's six recordings are NOT reused here. They were cut on 1 September,
 * before guarantees were removed, before the single ${'$'}9,997 price and before
 * ad spend started running through us — so they may state things this page
 * now contradicts. Two of the questions match word for word and were still
 * left unwired for that reason.
 *
 * Figures come from lib/agency-offer.ts so an answer can never disagree with
 * the pricing block above it.
 */
export const BOOKING_B_FAQ: FaqItem[] = [
  {
    // NO AUDIO: b-how-it-works.mp3 was rendered from the old answer, which
    // ended "The target is 50 qualified advisory leads inside 90 days of
    // launch" — an offer retired on 2026-11-09 (see lib/agency-offer.ts).
    // Re-render it from the answer below the way the pricing item at the end
    // of this list describes, then put this line back:
    //   audio: '/audio/faq/b-how-it-works.mp3',
    question: 'How exactly does the system get me higher-value clients?',
    answer:
      `We build the front end a high earner judges you by — the website, the booking flow, the portal they log into — and then run Meta campaigns at business owners and high-income individuals who are actively looking for tax help. The ads do not sell your firm; they offer a conversation about what someone is overpaying. Intake, follow-up and reminders are automated, so the ones who respond land on your calendar already knowing what the meeting is about. Every one of them is a tax-planning client worth ${usd(AGENCY_ENGAGEMENT_LOW)} to ${usd(AGENCY_ENGAGEMENT_HIGH)} an engagement.`,
  },
  {
    // NO AUDIO since 2026-11-19: b-who-runs-ads.mp3 says the ad budget "is
    // part of your monthly and runs through us". Under the retainer the firm
    // pays Meta directly on its own card (lib/agency-offer.ts). Re-render it
    // the way the pricing item at the end of this list describes, then put
    // this line back:
    //   audio: '/audio/faq/b-who-runs-ads.mp3',
    question: 'Who runs the ads — you or a white-label agency?',
    answer:
      `We do, in house. No white-label, no subcontractor, no media buyer you never meet. We build the campaigns, write and produce the creative, and manage the Facebook ad account day to day.\n\nThe ad budget is yours and is paid by you: at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, straight to Meta on your own card. It never passes through us. The weekly update shows exactly what went out and what it brought back.`,
  },
  {
    // NO AUDIO: b-timeline.mp3 was rendered from an old answer, "10 to 14
    // days" (retired 2026-11-09 for "about 21", which went on 2026-12-11 for
    // "7 to 14 days", 30 at the outside). Same restore steps as the pricing
    // item at the end of this list; render from this answer, not the old mp3.
    question: 'How soon can this be up and running?',
    answer:
      `${AGENCY_LAUNCH_WINDOW} once we have what we need from you, for the whole system: the website, the portal, the funnel, the automations, the texting registration, your ad account and invoicing. Launch is the day your ads go live.\n\nThe variable is almost never us. It is how fast branding, logins and approvals come back, plus the carriers' and the ad platform's own reviews, which nobody controls. Send everything in the first few days and you keep it on schedule. If it comes back slowly, ${AGENCY_LAUNCH_OUTSIDE}.`,
  },
  {
    // NO AUDIO: b-what-you-own.mp3 says the portal and automations "stop
    // working when the engagement does". Marcel, 2026-11-09: the firm owns
    // all of it and pays its own hosting (components/TermsAndConditions,
    // section 6). Re-render it the way the pricing item below describes.
    // Marcel, 2026-11-09 (later): the one exception is the ad creative,
    // which Nexli keeps. Never "all of it" again.
    // Marcel, 2026-12-09 (the new letter): what we build becomes theirs
    // once the six months are paid, right away with the prepayment, and
    // the Maintenance Plan keeps it running after (lib/agency-offer).
    question: 'What do I actually own at the end of it?',
    answer:
      `${OWNERSHIP_TERMS} You pay your hosting provider directly, so none of it sits on our bill.\n\nWhat the monthly pays for is us: keeping the whole system maintained, changing the funnels, ads and automations as they need it, and running the campaigns. If we part ways, that work stops, and so do the campaigns we run for you.\n\n${MAINTENANCE_PLAN_TERMS}\n\nThe honest version: a system nobody is tuning goes stale. The part that keeps it bringing in tax-planning clients is the part you are paying us to do.`,
  },
  {
    question: "How secure is this for my clients' data? What about compliance?",
    audio: '/audio/faq/b-security.mp3',
    answer:
      'Documents are encrypted with AES-256 at rest and TLS in transit — the same standard banks use — and the portal is built to GLBA/FTC Safeguards and the IRS Publication 4557 requirements for tax professionals. Access is per-client, so one of your clients can never see another one.\n\nWhat that does not mean: we are not your compliance department. Your WISP, your retention policy and who on your team gets access are yours to set, and we will build around whatever you already have rather than hand you a policy and call it done.',
  },
  {
    question: 'How often will we actually talk?',
    audio: '/audio/faq/b-communication.mp3',
    answer:
      'Once a week, reliably. You get a written update covering exactly what we did in the ad account and in the business that week, and what it produced. Not a dashboard link — a personal note.\n\nWe also run an internal survey every week on how the work is going, so problems surface while they are still small.\n\nWe are not on call, and you will not be chasing us for a status. Nothing is worse than an agency delivering and never telling you.',
  },
  {
    question: 'Who is actually running my account?',
    audio: '/audio/faq/b-who-runs-account.mp3',
    answer:
      'Marcel, the founder. Not a junior, not a pod, not someone you meet once on the kickoff call and never again. As the firm grows that will change, and we will tell you before it does.',
  },
  {
    // NO AUDIO, DELIBERATELY, AND THE ONLY ITEM WITHOUT IT.
    //
    // b-pricing.mp3 was rendered from the old string, which ended "because
    // it depends on what you already have". That claim was retired on
    // 2026-10-20 and the written answer below is now corrected: the setup
    // fee is FLAT, the same for every firm. The clip cannot be re-rendered
    // — the ElevenLabs key in .env.local returns 401 — so the choice was
    // between Daniela's voice making a money claim the company no longer
    // makes, and this question having no player. Silence wins.
    //
    // The header above calls this out as the safe move: dropping `audio`
    // falls back to the written reply and the layout is identical.
    //
    // TO RESTORE: put a working ELEVENLABS_API_KEY in .env.local, then
    //   npx tsx scripts/generate-faq-audio.ts --force --only b-pricing
    // and add `audio: '/audio/faq/b-pricing.mp3',` back here. The script
    // renders from the string below, so the two cannot drift again.
    //
    // Rewritten 2026-11-19 for THE RETAINER (lib/agency-offer.ts): no setup
    // fee, the ad budget paid straight to Meta, plus 10% performance pay,
    // explained plainly with PERFORMANCE_PLAIN (Marcel, later the same day:
    // not 10% of every sale), and the prepay is not offered on the page.
    // Candor reads this answer too (lib/candor-corpus.ts).
    question: 'How is the price built?',
    answer:
      `${usd(AGENCY_RETAINER_MONTHLY)} a month, with no separate setup fee. That is the website, the portal, the funnel and the automations, built and run for you, plus the campaigns. We do not sell the pieces separately because they do not work separately.\n\nOn top of that there is ${AGENCY_PERFORMANCE_PERCENT} performance pay. ${PERFORMANCE_PLAIN}\n\nYour ad budget is separate and never passes through us: at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, paid directly to Meta on your own card.\n\nBilling starts when you sign, with the first month. The initial term is ${AGENCY_RETAINER_TERM_MONTHS} months from signing, and it renews for another ${AGENCY_RETAINER_TERM_MONTHS} months unless you give written notice at least ${AGENCY_RENEWAL_NOTICE_DAYS} days before it ends. ${NO_EARLY_CANCELLATION}`,
  },
];
