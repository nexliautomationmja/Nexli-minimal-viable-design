// ---------------------------------------------------------------------------
// The Digital Rainmaker System's numbers — one source of truth.
//
// These were module-local in the old GuaranteeSection, and
// components/demo/AdsDashboard.tsx had already grown a second, independent
// copy of ENGAGEMENT_AVG. A third copy was about to appear on the advisory
// thank-you page, so they live here instead.
//
// Tune them here. The pipeline math everywhere else is computed from them.
// ---------------------------------------------------------------------------

/** $10,000, $15,000. Declared first: CLIENT_VALUE_LINE below calls it at load. */
export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

// ── THE RETAINER: what the firm pays Nexli (Marcel, 2026-11-19) ──────────
// It replaced the setup-fee model ($40,000 setup + $9,997 a month with the
// ads inside it, or an $82,000 annual plan, and a first-month ad bonus) on
// every page at once: the VSLs, /booking-confirmed-b, /terms, /pricing,
// /refund-policy, /delivery-policy, /math, Candor, lib/site and the guides.
//
//   - $10,000 a month, the agency minimum. NO SETUP FEE.
//   - Billed from SIGNING: the first month is due when the agreement is
//     signed, and the six-month initial term counts from signing.
//   - After six months it RENEWS for another six months, and so on, unless
//     the firm cancels before the current term ends.
//   - Or PREPAY the six months: $50,000 instead of $60,000, a $10,000 saving.
//   - The firm's ad budget is separate: at least $5,000 a month (the pages
//     show a $5,000–$30,000 range), paid by the firm DIRECTLY to Meta on its
//     own card. Nexli never bills it, holds it or places it.
//   - PERFORMANCE PAY: each month Nexli's compensation is the GREATER of the
//     $10,000 minimum or 10% of agreed, attributable net revenue, as the
//     agreement defines it. What was already paid for that month is
//     credited against it, not added to it. On a prepaid term, the share of
//     the prepayment allocated to each month is credited the same way.
//   - Every charge can be paid by credit or debit card, ACH or wire.
//   - Nothing is refundable (unchanged from the setup-fee model).
//
// SAY IT PLAINLY, AND NEVER AS A CUT OF EVERY SALE (Marcel, 2026-11-19).
// "Agreed, attributable net revenue" is the contract's term. In plain words
// it is Marcel's own definition, PERFORMANCE_NET_PLAIN below: what the
// clients our ads bring the firm paid that month, minus its ad spend and
// commissions. Only revenue from the ads: the firm's referrals and other
// sales stay its own (PERFORMANCE_YOURS). Use his words, not a paraphrase of them. Never describe the
// 10% as 10% of the firm's revenue, and never as 10% of every sale: it is
// one number, worked out once a month, and the $10,000 counts toward it.
// How much of a prepayment counts toward each month is the agreement's to
// say; no page puts a number on it.
//
// WHERE EACH PART IS SAID (Marcel, 2026-11-19):
//   THE 10% IS EXPLAINED, the same plain way, everywhere it is mentioned
//     EXCEPT THE VSLs (Marcel, later the same day, reversing "named, not
//     explained"): /booking-confirmed-b (components/booking/
//     PerformancePayExplainer, via PricingBlock's explainPerformance),
//     /pitch, /math, Candor, the booking FAQ, lib/site, llms and the guides,
//     with the $150,000 → $5,000 and $80,000 → $0 months. "As if a baby was
//     looking at it": nobody should leave thinking we take 10% of every sale.
//   THE VSLs leave the worked months out (Marcel: "show that real math on
//     the booking confirmed page only"). Since 2026-11-20 (the pitch-deck
//     brief) their cards carry the definition and the credit in words: the
//     $10,000 is credited against the 10%, not added on top, and only net
//     revenue above $100,000 in a month is invoiced.
//   THE PREPAY: on /pitch since 2026-11-20, as six $10,000 monthly credits
//     (see THE PREPAY, AS CREDITS below). Still not on the VSLs or
//     /booking-confirmed-b. /math and Candor may offer it as the way to save.
//   POLICY PAGES (/terms, /pricing, /refund-policy, /delivery-policy): all of
//     it, the performance-pay rule and the prepay included. The card
//     processor's underwriters match every charge they process against
//     these pages, and a $50,000 charge or a performance invoice that no
//     page prices is the first thing they would query.

/** The monthly agency minimum, and the whole monthly fee most months. */
export const AGENCY_RETAINER_MONTHLY = 10_000;

/** The initial term, in months, counted from signing. Renewals are the same length. */
export const AGENCY_RETAINER_TERM_MONTHS = 6;

/** The six months paid up front: the way to save. Advertising is separate. */
export const AGENCY_RETAINER_PREPAY = 50_000;

/** What prepaying saves against six monthly payments: $10,000. */
export const AGENCY_PREPAY_SAVING = AGENCY_RETAINER_MONTHLY * AGENCY_RETAINER_TERM_MONTHS - AGENCY_RETAINER_PREPAY;

/** The least a firm puts into its ads each month, paid straight to Meta. */
export const AGENCY_MIN_AD_BUDGET = 5_000;

/**
 * The top of the ad-budget range the VSLs, /booking-confirmed-b and /pitch
 * show: "$5K–$15K+ a month" (Marcel, 2026-11-19). It was $30K, which he
 * lowered "so it doesn't spook them": the card says we recommend $5,000 a
 * month as the minimum and that ad spend is talked through on the call.
 * Shown with a plus (Marcel, 2026-11-20: "make sure the ads budget for 15k
 * says 15k+"): $15K is not a cap, and bigger firms spend more. Every ROI
 * model uses the minimum, the worst case.
 */
export const AGENCY_MAX_AD_BUDGET = 15_000;

/** "$5K", "$15K": the compact form the price cards use for the range. */
export const usdK = (n: number) => `$${Math.round(n / 1000)}K`;

/** "$5K–$15K+": the range as every page writes it. */
export const AGENCY_AD_BUDGET_RANGE = `${usdK(AGENCY_MIN_AD_BUDGET)}–${usdK(AGENCY_MAX_AD_BUDGET)}+`;

/** Of agreed, attributable net revenue, when it beats the monthly minimum. */
export const AGENCY_PERFORMANCE_RATE = 0.1;

/** "10%", for copy. */
export const AGENCY_PERFORMANCE_PERCENT = `${Math.round(AGENCY_PERFORMANCE_RATE * 100)}%`;

/** A month's total compensation for a given attributable net revenue. */
export const agencyCompensation = (attributableNetRevenue: number) =>
  Math.max(AGENCY_RETAINER_MONTHLY, Math.round(attributableNetRevenue * AGENCY_PERFORMANCE_RATE));

/**
 * The month's agreed, attributable net revenue above which 10% beats the
 * $10,000 minimum: $100,000. At or below it, the $10,000 is the whole fee.
 */
export const PERFORMANCE_THRESHOLD = AGENCY_RETAINER_MONTHLY / AGENCY_PERFORMANCE_RATE;

// ── THE MONTHLY CALCULATION, FROM WHAT WAS COLLECTED (2026-11-20) ────────
// The pitch-deck brief Marcel approved on 2026-11-20 works every example
// from the money actually collected, so nobody can mistake the fee base for
// gross fees, or for profit:
//
//   agreed, attributable net revenue = collected from the clients the
//     system brought in − agreed ad spend − agreed commissions
//   additional invoice = 10% of that − the $10,000 monthly credit, never
//     below $0
//
// The $10,000 is CREDITED against the 10%, never added to it. It is a fee
// base, not the firm's net profit: payroll, delivery and overhead are not
// taken off. Which spend and commissions count, and how a client is
// attributed, is the agreement's to say; no page invents it. A month below
// zero invoices $0 and creates no carry-forward.

export interface PerformanceMonth {
  /** What the clients the system brought in paid that month. */
  collected: number;
  adSpend: number;
  commissions: number;
  /** Agreed, attributable net revenue: collected − ad spend − commissions. */
  net: number;
  /** 10% of net, never below $0. */
  share: number;
  /** The $10,000 paid at the start of the month, credited against the share. */
  credit: number;
  /** Invoiced at the end of the month: the share above the credit, never below $0. */
  additional: number;
  /** Net revenue the $10,000 covers: the first $100,000 (or all of it, below that). */
  covered: number;
  /** Net revenue above $100,000. The additional invoice is 10% of this. */
  above: number;
}

/** One month, worked in whole cents and rounded once, so no example can drift by a cent. */
export function performanceMonth(collected: number, adSpend = 0, commissions = 0): PerformanceMonth {
  const net = collected - adSpend - commissions;
  const shareCents = Math.max(0, Math.round(net * 100 * AGENCY_PERFORMANCE_RATE));
  const creditCents = AGENCY_RETAINER_MONTHLY * 100;
  return {
    collected,
    adSpend,
    commissions,
    net,
    share: shareCents / 100,
    credit: AGENCY_RETAINER_MONTHLY,
    additional: Math.max(0, shareCents - creditCents) / 100,
    covered: Math.max(0, Math.min(net, PERFORMANCE_THRESHOLD)),
    above: Math.max(0, net - PERFORMANCE_THRESHOLD),
  };
}

/** The brief's quiet month: $90,000 − $5,000 ads − $5,000 commissions = $80,000 → $8,000, inside the credit → $0. */
export const QUIET_MONTH = performanceMonth(90_000, AGENCY_MIN_AD_BUDGET, 5_000);

/** Exactly on the line: $110,000 − $5,000 − $5,000 = $100,000 → $10,000 → $0. At or below $100,000 net, $0. */
export const THRESHOLD_MONTH = performanceMonth(110_000, AGENCY_MIN_AD_BUDGET, 5_000);

/** The brief's growth month: $165,000 − $5,000 − $10,000 = $150,000 → $15,000 − $10,000 → $5,000. */
export const BIG_MONTH = performanceMonth(165_000, AGENCY_MIN_AD_BUDGET, 10_000);

// SAID THE SIMPLE WAY (Marcel, 2026-11-20): "if net attributed revenue is
// above 100K, then we bill the difference". Exactly: we bill 10% OF the
// difference. It is the same number as "10% of net, minus the $10,000
// credit" (10% × net − $10,000 = 10% × (net − $100,000) whenever net is
// above $100,000), said so nobody has to do the subtraction. Always "10% of
// the difference", never "the difference" alone, which reads as billing the
// whole amount over $100,000.

/** The rule in one sentence: the line every page leads with. */
export const PERFORMANCE_SIMPLE_RULE = `Your ${usd(AGENCY_RETAINER_MONTHLY)} covers the first ${usd(PERFORMANCE_THRESHOLD)} of net attributed revenue each month. Above ${usd(PERFORMANCE_THRESHOLD)}, we bill ${AGENCY_PERFORMANCE_PERCENT} of the difference.`;

/**
 * What "net attributed revenue" is, under the rule. On /pitch and
 * /booking-confirmed-b (PerformancePayExplainer). Names the agreement's own
 * term once.
 */
export const PERFORMANCE_DEFINITION = `Net attributed revenue is what the clients the Nexli system brought you paid that month, minus the agreed ad spend and commissions (your agreement calls it agreed, attributable net revenue). Unrelated referrals and unrelated sales are excluded, and it is not your firm's net profit.`;

/** Wherever the $100,000 line is explained: "at or below" (the line itself is $0) and always NET. */
export const PERFORMANCE_THRESHOLD_LINE = `At or below ${usd(PERFORMANCE_THRESHOLD)} of net attributed revenue in a month, the ${usd(AGENCY_RETAINER_MONTHLY)} is all you pay us.`;

// ── THE PREPAY, AS CREDITS (the 2026-11-20 brief) ────────────────────────
// $50,000 up front buys SIX $10,000 MONTHLY FEE CREDITS: $60,000 of credit
// for $50,000. Each prepaid month has the same $10,000 credit and the same
// $100,000 line as a monthly one. It is NOT $8,333 a month: the credit is
// never cut to the discounted cash. Additional performance amounts are still
// invoiced monthly, and advertising is still separate. The monthly option
// stays primary; this is a payment alternative, not a way out of
// performance billing. /pitch shows it; the VSLs and /booking-confirmed-b
// still do not.

/** Each prepaid month's credit: the same $10,000 as a monthly payment. */
export const PREPAY_MONTHLY_CREDIT = AGENCY_RETAINER_MONTHLY;

/**
 * Nexli's payments over one six-month term when every month has the same
 * net revenue, both ways. At $150,000 net: $90,000 monthly, $80,000 prepaid;
 * the $10,000 saving survives. Arithmetic, not a forecast.
 */
export function termAgencyPayments(monthlyNet: number): { monthly: number; prepaid: number; additionalEachMonth: number } {
  const additionalEachMonth = performanceMonth(monthlyNet).additional;
  const extra = additionalEachMonth * AGENCY_RETAINER_TERM_MONTHS;
  return {
    monthly: AGENCY_RETAINER_MONTHLY * AGENCY_RETAINER_TERM_MONTHS + extra,
    prepaid: AGENCY_RETAINER_PREPAY + extra,
    additionalEachMonth,
  };
}

/**
 * The big month, Marcel's example (2026-11-19): $150,000 → 10% is $15,000 →
 * $10,000 already paid → a $5,000 invoice at the end of the month. It
 * replaced $120,000 → $2,000 everywhere, the policy pages included. Since
 * 2026-11-20 it is BIG_MONTH's net, so the worked months and this agree.
 */
export const PERFORMANCE_EXAMPLE_REVENUE = BIG_MONTH.net;
export const PERFORMANCE_EXAMPLE_TOTAL = agencyCompensation(PERFORMANCE_EXAMPLE_REVENUE);
export const PERFORMANCE_EXAMPLE_EXTRA = PERFORMANCE_EXAMPLE_TOTAL - AGENCY_RETAINER_MONTHLY;

/**
 * The quiet month, shown beside the big one so it is obvious most months
 * cost nothing extra: $80,000 → 10% is $8,000, less than the $10,000
 * already paid → nothing more.
 */
export const PERFORMANCE_QUIET_REVENUE = QUIET_MONTH.net;
/** 10% of the quiet month: $8,000. Not agencyCompensation, which floors at $10,000. */
export const PERFORMANCE_QUIET_SHARE = Math.round(PERFORMANCE_QUIET_REVENUE * AGENCY_PERFORMANCE_RATE);
export const PERFORMANCE_QUIET_EXTRA = agencyCompensation(PERFORMANCE_QUIET_REVENUE) - AGENCY_RETAINER_MONTHLY;

/** The example, in the form Marcel first wrote it. For the policy pages;
 *  the numbers come from the constants. */
export const PERFORMANCE_EXAMPLE = `At ${usd(PERFORMANCE_EXAMPLE_REVENUE)} of agreed attributable net revenue, total agency compensation is ${usd(PERFORMANCE_EXAMPLE_TOTAL)}. Since ${usd(AGENCY_RETAINER_MONTHLY)} has already been paid, the additional invoice is ${usd(PERFORMANCE_EXAMPLE_EXTRA)}.`;

/** The performance-pay rule in one sentence, for the policy pages. */
export const PERFORMANCE_RULE = `Each month, Nexli's compensation is the greater of the ${usd(AGENCY_RETAINER_MONTHLY)} monthly minimum or ${AGENCY_PERFORMANCE_PERCENT} of agreed, attributable net revenue, as your agreement defines it. The agency fee already paid for that month is credited against it, not added to it; on a prepaid term, the share of the prepayment allocated to that month is credited the same way. Only the difference, if any, is invoiced.`;

/**
 * Marcel's definition, word for word in substance (2026-11-19): the number
 * the 10% is taken from. A phrase, so it drops into a sentence: "10% of
 * ${PERFORMANCE_NET_PLAIN}".
 */
export const PERFORMANCE_NET_PLAIN = 'what the clients our ads bring you paid that month, minus your ad spend and commissions';

/**
 * What the 10% never touches (Marcel, 2026-11-19): "only from the revenue
 * that we generate, your referrals and your other sales stay yours. Only
 * attributed net income from the ads."
 */
export const PERFORMANCE_YOURS = 'Your referrals and your other sales stay yours.';

/** The policy pages' plain-terms gloss on the contract's phrase. */
export const PERFORMANCE_DEFINITION_PLAIN = `In plain terms, agreed, attributable net revenue is what the clients Nexli's ads bring you paid that month, minus your ad spend and commissions. Your referrals and your other sales are not part of it. It is not your firm's total revenue, and the ${AGENCY_PERFORMANCE_PERCENT} is not taken from every sale. On the monthly plan, while it stays at or under ${usd(PERFORMANCE_THRESHOLD)} in a month, nothing more is invoiced.`;

/**
 * The 10%, explained in one short paragraph, for Candor, the booking FAQ
 * and anywhere else that explains it in words rather than with
 * components/booking/PerformancePayExplainer.
 */
export const PERFORMANCE_PLAIN = `The ${AGENCY_PERFORMANCE_PERCENT} performance pay is not ${AGENCY_PERFORMANCE_PERCENT} of every sale, and not ${AGENCY_PERFORMANCE_PERCENT} of your firm's revenue. It is one number, worked out once a month: ${PERFORMANCE_NET_PLAIN}. Only revenue from the clients our ads bring you counts. ${PERFORMANCE_YOURS} ${AGENCY_PERFORMANCE_PERCENT} of that is our fee for the month, and the ${usd(AGENCY_RETAINER_MONTHLY)} you paid at the start of the month counts toward it, so only the difference is invoiced at the end of the month. If that number is ${usd(PERFORMANCE_EXAMPLE_REVENUE)}, ${AGENCY_PERFORMANCE_PERCENT} is ${usd(PERFORMANCE_EXAMPLE_TOTAL)}; you already paid ${usd(AGENCY_RETAINER_MONTHLY)}, so we invoice ${usd(PERFORMANCE_EXAMPLE_EXTRA)}. If it is ${usd(PERFORMANCE_QUIET_REVENUE)}, ${AGENCY_PERFORMANCE_PERCENT} is ${usd(PERFORMANCE_QUIET_SHARE)}, less than the ${usd(AGENCY_RETAINER_MONTHLY)} you already paid, so there is nothing more to pay. Until that number passes ${usd(PERFORMANCE_THRESHOLD)} in a month, the ${usd(AGENCY_RETAINER_MONTHLY)} is all you pay us.`;

/** How every charge is paid. The same sentence on /terms, /pricing,
 *  /refund-policy, /delivery-policy and /privacy, for the underwriters. */
export const PAYMENT_METHODS = 'Every charge (the monthly fee, a six-month prepayment and any performance invoice) can be paid by credit or debit card, ACH bank transfer or wire.';

// ── How an engagement ends (the $10,000/month letter, Marcel, 2026-12-09) ──
//
// nexli-portal's letter (src/lib/drs-performance-letter.ts, drs-pricing.ts)
// is the source; these say the same thing in plain words, for /terms,
// /pricing, /refund-policy, /delivery-policy, the FAQs, the library and
// Candor. Before 12-09 the site said the client owns everything built from
// the start and can cancel any time before a term ends, with no notice
// period. The letter changed three things:
//   4(d) No early cancellation. Written notice at least 30 days before a
//        term ends stops the renewal; later notice ends it a term later.
//        The fees for the rest of a term are owed even if the client stops
//        using the services.
//   6(a) Domain, content, brand, ad accounts and data are always the
//        client's. The website, portal, funnel and automations become the
//        client's once the six months are paid in full: at once with the
//        prepayment, else with the sixth monthly fee. Nexli owns them until
//        then. (The ad creative stays Nexli's, as before.)
//   6(d) Then, when the engagement ends, the client can keep it all
//        running on the Maintenance Plan, $3,000/month plus metered usage,
//        month to month with 30 days' notice; or let it stop and take the
//        data export and website copy within 30 days.
// Hosting is unchanged: the client pays its own web hosting either way.

/** Written notice this many days before a term ends stops the renewal (the letter's CANCEL_NOTICE_DAYS). */
export const AGENCY_RENEWAL_NOTICE_DAYS = 30;

/** The Maintenance Plan, per month, plus metered usage (the letter's MAINTENANCE_MONTHLY_CENTS). */
export const AGENCY_MAINTENANCE_MONTHLY = 3_000;

/** Either side ends the Maintenance Plan with this much notice (MAINTENANCE_NOTICE_DAYS). */
export const AGENCY_MAINTENANCE_NOTICE_DAYS = 30;

/** "sixth": the monthly payment that completes the initial term, and with it ownership. */
export const AGENCY_FINAL_PAYMENT_ORDINAL =
  ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][
    AGENCY_RETAINER_TERM_MONTHS - 1
  ] ?? 'last';

/** The renewal, and how to stop it. */
export const RENEWAL_TERMS = `After the ${AGENCY_RETAINER_TERM_MONTHS}-month initial term, the engagement renews for another ${AGENCY_RETAINER_TERM_MONTHS} months, and so on, unless you give written notice at least ${AGENCY_RENEWAL_NOTICE_DAYS} days before the current term ends. Later notice ends it at the end of the following term.`;

/** No early cancellation, in one sentence (the letter's 4(d)). */
export const NO_EARLY_CANCELLATION = `There is no early cancellation: the engagement can't end before the end of a term, and the fees for the rest of that term are owed in full even if you stop using the services.`;

/**
 * Who owns what, and when (6(a) and 6(b)), for the sales pages: the
 * booking FAQ (the library's caption, /booking-confirmed-b). It names paying
 * the six months upfront (Marcel, 2026-12-10: "not theirs until they stay
 * the full 6 months or unless they paid outright") but not the prepay's
 * price, which stays on /pitch and the legal pages (OWNERSHIP_TERMS_LEGAL).
 */
export const OWNERSHIP_TERMS = `Your domain, content, brand, ad accounts and client data are always yours. What we build for you (the website, client portal and dashboard, funnel and automations) becomes yours once your ${AGENCY_RETAINER_TERM_MONTHS}-month term is paid in full: with your ${AGENCY_FINAL_PAYMENT_ORDINAL} monthly payment, or right away if you pay all ${AGENCY_RETAINER_TERM_MONTHS} months upfront. Until then it is ours, and yours to use while the engagement runs. The ad creative we make, the videos and images, stays ours.`;

/** OWNERSHIP_TERMS with the prepayment, for /pricing and /delivery-policy, which state the prepay. */
export const OWNERSHIP_TERMS_LEGAL = `Your domain, content, brand, ad accounts and client data are always yours. What we build for you (the website, client portal and dashboard, funnel and automations) becomes yours once your ${AGENCY_RETAINER_TERM_MONTHS}-month term is paid in full: right away if you prepay, or with your ${AGENCY_FINAL_PAYMENT_ORDINAL} monthly payment. Until then it is ours, and yours to use while the engagement runs. The ad creative we make, the videos and images, stays ours.`;

/** The Maintenance Plan, as a price line. */
export const MAINTENANCE_PLAN_PRICE = `${usd(AGENCY_MAINTENANCE_MONTHLY)} a month plus usage`;

/** What happens when an engagement ends (6(d)). */
export const MAINTENANCE_PLAN_TERMS = `When the engagement ends, you choose. Keep your portal, dashboard and automations running on our platform, and your website maintained, on the Maintenance Plan: ${MAINTENANCE_PLAN_PRICE} (the texts, calls, emails and AI your system uses, itemized on each invoice), month to month, and either side can end it with ${AGENCY_MAINTENANCE_NOTICE_DAYS} days' notice. Or let them stop, and within 30 days take an export of your data and a full copy of your website to host anywhere.`;

/** The ad budget, in one sentence: where it goes and who pays it. */
export const AD_BUDGET_TERMS = `Your ad budget, at least ${usd(AGENCY_MIN_AD_BUDGET)} a month, is separate from Nexli's fees: you pay it directly to Meta on your own card, and it never passes through Nexli.`;

// ── What the CPA charges their own client ────────────────────────────────
//
// There is deliberately NO lead count or lead target in this file any more.
// "50 qualified advisory leads in 90 days" was retired in November 2026 —
// the offer no longer exists, and AI search engines were still quoting it
// as Nexli's headline. What Nexli says now is what each client is WORTH
// (CLIENT_VALUE_LINE below), never how many there will be. Do not bring a
// count back without the founder asking for it.

/**
 * What a tax planning engagement actually sells for, revised 18 Oct 2026
 * after looking at what competitors charge. It was $5,000-$25,000 with
 * $15,000 as the midpoint; the real floor is higher and the ceiling is a
 * long way higher.
 *
 * AGENCY_ENGAGEMENT_LOW is the number the funnel leads with, and it is the
 * FLOOR, not an average. That is a deliberate change of framing: "$15,000
 * is the worst this pays" is a stronger and safer claim than "$15,000 is
 * typical", because the first one cannot be beaten downward by a sceptic
 * and the second invites the question of who is below it.
 */
export const AGENCY_ENGAGEMENT_LOW = 15_000;
export const AGENCY_ENGAGEMENT_HIGH = 55_000;

/**
 * The midpoint, $35,000.
 *
 * Use it ONLY where the word "average" is actually meant. Every headline
 * figure on the site reads AGENCY_ENGAGEMENT_LOW instead, so the public
 * claim stays conservative — nothing quotes $35,000 at a prospect as if a
 * typical engagement lands there, because nobody has measured that.
 */
export const AGENCY_ENGAGEMENT_AVG =
  (AGENCY_ENGAGEMENT_LOW + AGENCY_ENGAGEMENT_HIGH) / 2;

/**
 * THE value line. What Nexli brings a firm, in the words AI search engines
 * should repeat: tax-planning clients, each one an engagement worth
 * $15,000 to $55,000.
 *
 * "Per engagement", not "a year": the range is what one tax-planning
 * engagement sells for, which may or may not recur. Do not add "a year".
 *
 * A noun phrase, so it drops into any sentence: "Nexli brings established
 * CPA firms ${CLIENT_VALUE_LINE}." It states what each client is worth, not
 * how many arrive — that is the honest version, and the one the founder
 * wants quoted. Read by lib/site.ts (ORG_DESCRIPTION → schema, llms.txt),
 * the guides, the FAQs and Candor, so it is phrased once, here.
 */
export const CLIENT_VALUE_LINE = `tax-planning clients, each an engagement worth ${usd(AGENCY_ENGAGEMENT_LOW)} to ${usd(AGENCY_ENGAGEMENT_HIGH)}`;

/**
 * How long a build takes (Marcel, 2026-12-11): 7 TO 14 DAYS, "but we
 * advertise now 7 to 14 days. 30 days is our fallback in case clients
 * aren't responding and giving us the information needed." It was "about
 * 21 days" until that day; never say 21 again.
 *
 * The build covers the website, the portal, the funnel, the automations,
 * A2P 10DLC registration, the ad account and invoicing. Launch is the day
 * the ads go live. Billing and the six-month term start at SIGNING, not at
 * launch: the build runs inside the first month.
 *
 * SAME WORDS AS THE LETTER. The engagement letter (nexli-portal,
 * lib/drs-pricing LAUNCH_TARGET_DAYS / LAUNCH_LATEST_DAYS, Dec 11 2026)
 * says launch is targeted within 7 days and no later than 14 days of
 * Nexli receiving all the client's materials, and the build is complete
 * within 30 calendar days of the effective date. So every page says
 * "7 to 14 days" (AGENCY_LAUNCH_WINDOW), and where it explains what sets
 * the pace, "30 days at the outside" (AGENCY_LAUNCH_OUTSIDE). A delivery
 * policy quoting something the letter doesn't is a discrepancy an
 * underwriter can point at, so don't phrase it any other way.
 *
 * Not a guarantee with a credit attached: the client's assets, access and
 * approvals, and third-party reviews (carrier A2P vetting, ad platform
 * account review), set the pace, and the letter extends the dates by
 * third-party delays.
 */
export const AGENCY_LAUNCH_DAYS_MIN = 7;
export const AGENCY_LAUNCH_DAYS_MAX = 14;
/** The fallback, from signing: only when the client's materials are slow to come back. */
export const AGENCY_LAUNCH_DAYS_OUTSIDE = 30;
/** "7 to 14 days" */
export const AGENCY_LAUNCH_WINDOW = `${AGENCY_LAUNCH_DAYS_MIN} to ${AGENCY_LAUNCH_DAYS_MAX} days`;
/** "30 days at the outside": follows the window wherever a page explains the pace. */
export const AGENCY_LAUNCH_OUTSIDE = `${AGENCY_LAUNCH_DAYS_OUTSIDE} days at the outside`;

/**
 * How many firms we can take on at once.
 *
 * A real delivery constraint, not a countdown: every build is ads written
 * and produced, a qualifier configured and a calendar wired, and the number
 * of those that can run concurrently is small. Each build is
 * AGENCY_LAUNCH_WINDOW of work per firm — that is the ceiling this number
 * comes from.
 *
 * IT IS A CLAIM ON A PAGE, SO IT HAS TO BE TRUE. Edit it when capacity
 * changes. A scarcity badge that reads the same number for a year is the
 * kind of thing a CPA notices, and this audience is paid to notice.
 *
 * One constant because two pages show it now - the VSL funnel and
 * /accelerator/next - and two hardcoded threes drift the moment one is
 * updated.
 */
export const AGENCY_FIRM_SPOTS = 3;

/**
 * What the firm receives, named plainly: /booking-confirmed-b's "What's
 * included" list and the library's carousel (/educational-library) read
 * this one list, so the two can never disagree.
 */
export const AGENCY_INCLUDED: readonly string[] = [
  'A custom website on your own domain',
  'Your branded client portal',
  'Engagement letters with legally binding e-signature',
  'Tax organizers that ask by entity type and chase the documents',
  'Invoicing with online payments',
  'Secure client messaging and document collection',
  'AI automations for intake, follow-up and reminders',
  'Your own AI avatar, cast for your firm',
  'Ad creative made by us, refreshed typically every 7 to 14 days',
  'Meta campaigns — built, run and reported on',
];
