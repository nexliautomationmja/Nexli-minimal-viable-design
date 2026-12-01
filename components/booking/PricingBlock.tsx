'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  MessagesSquare,
  Percent,
  Plus,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import AnimatedNumber from '@/components/AnimatedNumber';
import MetaLogo from '@/components/icons/MetaLogo';
import PerformancePayExplainer from '@/components/booking/PerformancePayExplainer';
import { OUTFIT } from '@/components/funnel/primitives';
import {
  AGENCY_AD_BUDGET_RANGE,
  AGENCY_MAX_AD_BUDGET,
  AGENCY_MIN_AD_BUDGET,
  AGENCY_PERFORMANCE_PERCENT,
  AGENCY_PREPAY_SAVING,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RETAINER_PREPAY,
  AGENCY_RETAINER_TERM_MONTHS,
  PERFORMANCE_THRESHOLD,
  PREPAY_MONTHLY_CREDIT,
  usd,
  usdK,
} from '@/lib/agency-offer';

/**
 * What the engagement costs: THE RETAINER in lib/agency-offer.ts (Marcel,
 * 2026-11-19). On the VSLs, right above the calendar, and on
 * /booking-confirmed-b.
 *
 * Shared rather than copied because a price laid out differently on two
 * pages reads as two different prices, and these two pages are read minutes
 * apart: the VSL, then the confirmation after booking.
 *
 * DRAWN IN /math's LANGUAGE (Marcel, 2026-11-19): not one box with the
 * price in it, but the "How the math works" chain. Three numbered cards
 * with their icon tiles are what the firm pays: the monthly minimum, the
 * performance fee, its own ad budget. Under them, a small diagram of where
 * that money goes (Nexli, and Meta directly, never through us) and the
 * terms.
 *
 * NEVER A BARE "$10,000 + 10%" (the pitch-deck brief Marcel approved,
 * 2026-11-20): it reads as the full 10% on top. Said the simple way (Marcel,
 * the same day): the $10,000 covers the first $100,000 of net attributed
 * revenue, and the performance card is "10% of net attributed revenue ABOVE
 * $100,000". That is the same number as 10% of net minus the $10,000
 * credit, and a plus before it is the kind the brief allows, because it only
 * ever means the amount above. On a phone each card has a shorter version
 * that still says it. (Join's `credit` style is kept for a future use.)
 *
 * THE REAL MATH ON /booking-confirmed-b AND /pitch, NOT THE VSLs (Marcel,
 * 2026-11-19). With `explainPerformance`, PerformancePayExplainer sits under
 * the three cards: the definition, then a quiet month ($0 more) beside a
 * growth month ($5,000 more), each worked from what was collected. The VSLs
 * leave the worked months out; their cards carry the definition in words.
 *
 * SHORT ON A PHONE ON THE VSLs (Marcel, 2026-11-20: "the pricing isn't too
 * large to where i have to do too much scrolling to get to the calendar").
 * With `phoneCompact`, below `sm` each card is a row (the tile beside the
 * label and the number) with the plus signs on the seams, the "where your
 * money goes" diagram is left out (it repeats the cards' two numbers, and
 * the ad card already says the budget goes straight to Meta), and the terms
 * are their titles. From `sm` up it is the same as everywhere else.
 * /booking-confirmed-b has no calendar under it and keeps the full block.
 *
 * THE PREPAY ONLY ON /pitch (`prepay`, 2026-11-20). The $50,000 six-month
 * prepay is six $10,000 monthly credits; the deck shows it under the
 * monthly option, smaller. The VSLs and /booking-confirmed-b still do not.
 *
 * DARK WHATEVER THE THEME. /booking-confirmed-b follows the site theme, so
 * every surface here is opaque navy rather than /math's translucent glass,
 * which would vanish on a white page. Only the kicker and the line under
 * the heading follow the theme.
 */

const SURFACE = 'linear-gradient(160deg, #101c33 0%, #0a1020 100%)';
/** "six", for the prepay's sentence. */
const TERM_WORD = AGENCY_RETAINER_TERM_MONTHS === 6 ? 'six' : String(AGENCY_RETAINER_TERM_MONTHS);
const MUTED = 'rgba(255,255,255,0.62)';

type Tone = 'emerald' | 'amber' | 'blue' | 'cyan';

/** /math's tile colours (components/math/ChainIcons). */
const TONES: Record<Tone, { tile: string; text: string; shadow: string; line: string }> = {
  emerald: { tile: 'bg-emerald-500/20 border-emerald-500/30', text: 'text-emerald-400', shadow: 'rgba(16,185,129,0.35)', line: '#10B981' },
  amber: { tile: 'bg-amber-500/20 border-amber-500/30', text: 'text-amber-400', shadow: 'rgba(245,158,11,0.35)', line: '#F59E0B' },
  blue: { tile: 'bg-blue-500/20 border-blue-500/30', text: 'text-blue-400', shadow: 'rgba(37,99,235,0.35)', line: '#0081FB' },
  cyan: { tile: 'bg-cyan-500/20 border-cyan-500/30', text: 'text-cyan-400', shadow: 'rgba(6,182,212,0.35)', line: '#06B6D4' },
};

/** A tile with a Lucide icon or a brand mark (the ad card uses Meta's, 2026-11-20). Decorative. */
function Tile({ Icon, tone, n }: { Icon: React.ComponentType<{ className?: string }>; tone: Tone; n?: number }) {
  const t = TONES[tone];
  return (
    <span className="relative inline-flex">
      <span
        aria-hidden="true"
        className={`flex h-11 w-11 items-center justify-center rounded-xl border ${t.tile}`}
        style={{ filter: `drop-shadow(0 4px 8px ${t.shadow})` }}
      >
        <Icon className={`h-5 w-5 ${t.text}`} />
      </span>
      {n !== undefined && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-black text-[#020617] ring-2 ring-[#0b1220]"
        >
          {n}
        </span>
      )}
    </span>
  );
}

/** Nexli's three chevrons, as in the page logo. */
function NexliMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-label="Nexli" role="img">
      <path d="M4 36L20 24L4 12L4 20L12 24L4 28L4 36Z" fill="#2563EB" />
      <path d="M12 36L28 24L12 12L12 18L18 24L12 30L12 36Z" fill="#3B82F6" />
      <path d="M20 36L44 24L20 12L20 18L32 24L20 30L20 36Z" fill="#06B6D4" />
    </svg>
  );
}

/**
 * `feed` (the library, 2026-12-01): the phone layout at every width, because
 * the library's feed is a phone-width column even on a desktop. Drops the
 * breakpoint classes (sm:, md:, lg:) so only the phone's are left.
 */
const phoneOnly = (c: string) =>
  c
    .split(/\s+/)
    .filter((t) => !/^(sm|md|lg|xl|2xl):/.test(t))
    .join(' ');

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: 'easeOut' as const, delay },
});

/**
 * The join between two cards: beside them on desktop, between them on a
 * phone. `tight` (phoneCompact) sits it on the seam between two cards on a
 * phone instead of in a gap of its own. `credit` is the join from the
 * $10,000 to the 10%: an arrow and "credited", never a plus (see the note
 * above). The cards say it in words too, so it is hidden from screen readers.
 */
function Join({ tight = false, credit = false, phone = false }: { tight?: boolean; credit?: boolean; phone?: boolean }) {
  const cx = (c: string) => (phone ? phoneOnly(c) : c);
  return (
    <div
      className={cx(`flex items-center justify-center lg:px-2 lg:py-0 ${tight ? 'relative z-10 -my-2.5 sm:my-0 sm:py-1' : 'py-1'}`)}
      aria-hidden="true"
    >
      {credit ? (
        <span className={cx("flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-[#0d1526] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-200 lg:flex-col lg:gap-1 lg:rounded-2xl lg:px-1.5 lg:py-2 lg:text-[9px]")}>
          <ArrowDown className={cx("h-3.5 w-3.5 lg:hidden")} strokeWidth={2.5} />
          <ArrowRight className={cx("hidden h-3.5 w-3.5 lg:block")} strokeWidth={2.5} />
          credited
        </span>
      ) : (
        <span
          className={cx(`flex items-center justify-center rounded-full border border-white/15 bg-[#0d1526] text-white/60 ${
            tight ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-8 w-8'
          }`)}
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </span>
      )}
    </div>
  );
}

/** One lane of "where your money goes": a line with a packet on it, then who gets it. */
function Lane({
  tone,
  logo,
  name,
  amount,
  detail,
  delay,
}: {
  tone: Tone;
  logo: React.ReactNode;
  name: string;
  amount: string;
  detail: string;
  delay: number;
}) {
  const still = useReducedMotion();
  const color = TONES[tone].line;
  return (
    <div className="flex items-center">
      <div className="relative h-[2px] min-w-[1rem] flex-1 rounded-full sm:min-w-[1.75rem]" style={{ background: `linear-gradient(90deg, rgba(255,255,255,0.12), ${color})` }}>
        {!still && (
          <motion.span
            aria-hidden="true"
            className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
            style={{ background: color, boxShadow: `0 0 10px ${color}` }}
            initial={{ left: '0%', opacity: 0 }}
            animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay }}
          />
        )}
      </div>
      <ChevronRight className="-ml-1.5 h-4 w-4 shrink-0" style={{ color }} aria-hidden="true" />
      {/* One width for both, so the two arrows end at the same point. */}
      <div className="ml-1 flex w-[12.75rem] shrink-0 items-center gap-2.5 rounded-xl border border-white/10 bg-[#0d1526] px-3 py-2.5 sm:w-60 sm:px-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
          {logo}
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">{name}</span>
          <span className="block text-sm font-bold text-white sm:text-[15px]">{amount}</span>
          <span className="block text-[11px] leading-snug sm:text-xs" style={{ color: MUTED }}>
            {detail}
          </span>
        </span>
      </div>
    </div>
  );
}

export default function PricingBlock({
  headline,
  explainPerformance = false,
  deck = false,
  phoneCompact = false,
  prepay = false,
  feed = false,
}: {
  /** The library's feed: the full phone layout at every width (phoneOnly). */
  feed?: boolean;
  headline?: React.ReactNode;
  /** /pitch only: the optional $50,000 six-month prepay, as six $10,000 credits. */
  prepay?: boolean;
  /** The VSLs: kept short on a phone so the calendar under it is close. See the note above. */
  phoneCompact?: boolean;
  /** Show the 10% worked out (PerformancePayExplainer): /booking-confirmed-b and /pitch. */
  explainPerformance?: boolean;
  /**
   * /pitch's pricing slide (Marcel, 2026-11-19: "the full pricing details
   * just like on the booking confirmed page"). The same pieces, laid out to
   * fit one screen: the three cards across the top, then the 10% worked out
   * beside where the money goes and the terms. No kicker; the slide has its
   * own heading.
   */
  deck?: boolean;
}) {
  // On the VSLs nothing under the cards works the 10% out, so the card ends
  // on the one line Marcel never wants missed (2026-11-19).
  const everySale = explainPerformance ? '' : ` Never ${AGENCY_PERFORMANCE_PERCENT} of every sale.`;
  const parts = [
    {
      n: 1,
      tone: 'emerald' as Tone,
      Icon: CircleDollarSign,
      label: 'Monthly minimum',
      value: (
        <AnimatedNumber
          value={AGENCY_RETAINER_MONTHLY}
          animateOnView
          format={(n) => usd(Math.round(n))}
        />
      ),
      unit: 'a month',
      // The brief's card (2026-11-20), said the simple way (Marcel, same day):
      // the $10,000 covers the first $100,000 of net attributed revenue.
      note: `Paid at the beginning of the month. It covers the first ${usd(PERFORMANCE_THRESHOLD)} of net attributed revenue that month. Includes the agreed build and ongoing management. ${AGENCY_RETAINER_TERM_MONTHS}-month initial term.`,
      noteShort: `Paid at the start of each month. Covers the first ${usd(PERFORMANCE_THRESHOLD)} of net attributed revenue. ${AGENCY_RETAINER_TERM_MONTHS}-month initial term.`,
      highlight: true,
    },
    {
      n: 2,
      tone: 'amber' as Tone,
      Icon: Percent,
      label: 'Performance fee',
      value: AGENCY_PERFORMANCE_PERCENT,
      // "If net attributed revenue is above 100K, we bill the difference"
      // (Marcel, 2026-11-20): 10% OF the difference. The same number as 10%
      // of net minus the $10,000 credit, so the plus beside this card is the
      // allowed kind: it only ever means the amount above the credit.
      unit: `of net attributed revenue above ${usd(PERFORMANCE_THRESHOLD)}`,
      note: `Net attributed revenue is what the clients the system brings you paid that month, minus the agreed ad spend and commissions. At or below ${usd(PERFORMANCE_THRESHOLD)}, you pay nothing more. Above it, we bill ${AGENCY_PERFORMANCE_PERCENT} of the difference at the end of the month.${everySale}`,
      noteShort: `Nothing more until net attributed revenue passes ${usd(PERFORMANCE_THRESHOLD)} in a month. Then we bill ${AGENCY_PERFORMANCE_PERCENT} of the difference.${everySale}`,
      highlight: false,
    },
    {
      n: 3,
      tone: 'blue' as Tone,
      // Meta's mark, not a bullhorn (Marcel, 2026-11-20): the same logo as
      // the Meta lane under the cards, because the budget goes to Meta.
      Icon: MetaLogo,
      label: 'Advertising, funded separately',
      // The range (Marcel, 2026-11-19). The top end counts up from the
      // bottom as it scrolls in, so the range opens out to $5K–$15K+. The
      // plus is there from the start: $15K is not a cap (2026-11-20).
      value: (
        <span className="whitespace-nowrap">
          {usdK(AGENCY_MIN_AD_BUDGET)}–
          <AnimatedNumber
            value={AGENCY_MAX_AD_BUDGET}
            animateOnView
            duration={1100}
            format={(n) => usdK(Math.max(AGENCY_MIN_AD_BUDGET, n))}
          />
          +
        </span>
      ),
      unit: 'a month',
      // "$5K–$15K+" is two characters longer than "$10,000", so it is drawn
      // a size smaller on a desktop row and a small phone, which keeps
      // "a month" beside it instead of on a line of its own.
      long: true,
      // $5K–$15K+, "so it doesn't spook them" (Marcel, 2026-11-19), with the
      // $5,000 minimum a recommendation, not a contract term (the brief).
      note: `Recommended minimum: ${usd(AGENCY_MIN_AD_BUDGET)} per month, paid directly to Meta on your own card. Agreed ad spend is subtracted before net attributed revenue is worked out. It is not part of Nexli’s payment.`,
      noteShort: `Recommended minimum ${usd(AGENCY_MIN_AD_BUDGET)} a month, paid directly to Meta on your own card. Not part of Nexli’s payment.`,
      highlight: false,
    },
  ];

  const terms: { Icon: LucideIcon; title: string; body: string }[] = [
    { Icon: Wrench, title: 'No separate setup fee', body: 'Nothing separate to pay for the build.' },
    {
      Icon: CalendarClock,
      title: `${AGENCY_RETAINER_TERM_MONTHS}-month initial term`,
      body: 'Long enough for the campaigns to have actually run.',
    },
    {
      Icon: MessagesSquare,
      title: 'Walked through on the call',
      body: explainPerformance
        ? 'The agreement, before anything is signed. Nothing here changes.'
        : 'The agreement and the performance fee, before anything is signed. Nothing here changes.',
    },
  ];

  // What you pay: three numbered cards and the plus signs between them, the
  // "How the math works" chain on /math. A two-column grid: the tile and the
  // label across the top, then the number and the note full width. With
  // phoneCompact, a phone puts the number in the second column under the
  // label, beside the tile, which saves a row per card.
  // Not compact in the feed: no calendar sits under it there, so it keeps
  // the money diagram and the terms' wording, like /booking-confirmed-b.
  const pc = phoneCompact && !deck;
  const cx = (c: string) => (feed ? phoneOnly(c) : c);
  const cards = (
    <div
      className={cx(`grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] ${
        deck ? '' : pc ? 'mt-6 sm:mt-8 lg:mt-10' : 'mt-8 lg:mt-10'
      }`)}
    >
      {parts.map((p, i) => (
        <React.Fragment key={p.label}>
          {i > 0 && <Join tight={pc} phone={feed} />}
          <motion.div {...rise(0.08 * i)} className="flex">
            <div
              className={cx(`grid w-full grid-cols-[auto_1fr] content-start gap-x-3 rounded-2xl border ${
                deck ? 'p-4' : pc ? 'p-4 sm:p-5 lg:p-6' : 'p-5 lg:p-6'
              } ${
                p.highlight
                  ? 'border-emerald-400/55 shadow-[0_0_50px_-16px_rgba(52,211,153,0.6)]'
                  : 'border-white/10'
              }`)}
              style={{ background: SURFACE }}
            >
              <span
                className={cx(`col-start-1 row-start-1 pr-1.5 pt-1.5 ${pc ? 'row-span-2 self-center sm:row-span-1 sm:self-auto' : ''}`)}
              >
                <Tile Icon={p.Icon} tone={p.tone} n={p.n} />
              </span>
              <span
                className={cx(`col-start-2 row-start-1 text-[10px] font-bold uppercase tracking-[0.16em] sm:text-[11px] ${
                  pc ? 'self-end justify-self-start sm:self-center sm:justify-self-end' : 'self-center justify-self-end'
                } ${TONES[p.tone].text}`)}
              >
                {p.label}
              </span>
              <div
                className={cx(`row-start-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 ${
                  deck ? 'col-span-2 mt-3' : pc ? 'col-start-2 mt-1 sm:col-span-2 sm:col-start-1 sm:mt-4' : 'col-span-2 mt-4'
                }`)}
              >
                <span
                  className={cx(`font-black leading-none tracking-tight text-white ${
                    deck
                      ? 'text-[2.3rem]'
                      : p.long
                        ? pc
                          ? 'text-[1.9rem] sm:text-[2.6rem]'
                          : 'text-[2.6rem]'
                        : pc
                          ? 'text-[2.1rem] sm:text-[2.6rem] lg:text-5xl'
                          : 'text-[2.6rem] lg:text-5xl'
                  }`)}
                >
                  {p.value}
                </span>
                {p.unit && <span className={cx("text-sm font-bold text-white/70 sm:text-base")}>{p.unit}</span>}
              </div>
              <span
                className={cx(`col-span-2 row-start-3 block leading-snug ${
                  deck ? 'mt-2 text-[12.5px]' : 'mt-3 text-[13px] sm:text-sm'
                }`)}
                style={{ color: MUTED }}
              >
                {/* The full card from sm up; the short one on a phone and on
                    the deck, where the full definition sits right under the
                    cards (PerformancePayExplainer) and the slide must fit
                    one screen. */}
                {deck ? (
                  p.noteShort
                ) : (
                  <>
                    <span className={cx("sm:hidden")}>{p.noteShort}</span>
                    <span className={cx("hidden sm:inline")}>{p.note}</span>
                  </>
                )}
              </span>
            </div>
          </motion.div>
        </React.Fragment>
      ))}
    </div>
  );

  // Where the money goes: one source, two lanes. The second lane is the
  // point: the ad budget goes from the firm to Meta, not to us.
  const moneyGoes = (
    <motion.div
      {...rise(0.2)}
      className={cx(`rounded-2xl border border-white/10 ${deck ? 'p-4' : 'p-4 sm:p-6'} ${pc ? 'hidden sm:block' : ''}`)}
      style={{ background: SURFACE }}
    >
      <div className={cx(`text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-400/90 sm:text-[11px] ${deck ? 'mb-3' : 'mb-5'}`)}>
        Where your money goes
      </div>
      <div className={cx("flex items-stretch gap-2 sm:gap-3")}>
        <div className="flex shrink-0 flex-col items-center justify-center gap-2">
          <Tile Icon={Building2} tone="cyan" />
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/55">Your firm</span>
        </div>
        <div className={cx(`relative flex flex-1 flex-col justify-center ${deck ? 'gap-2.5' : 'gap-4'}`)}>
          {/* The fork: one line down from the firm, a lane off each end. */}
          <span aria-hidden="true" className="absolute bottom-[22%] left-0 top-[22%] w-[2px] rounded-full bg-white/15" />
          {/* The plus here is allowed: it is explicitly only the amount
              above $100,000 (the brief, 2026-11-20). */}
          <Lane
            tone="emerald"
            logo={<NexliMark className="h-5 w-5" />}
            name="Nexli"
            amount={`${usd(AGENCY_RETAINER_MONTHLY)} monthly minimum`}
            detail={`+ ${AGENCY_PERFORMANCE_PERCENT} of net attributed revenue above ${usd(PERFORMANCE_THRESHOLD)}`}
            delay={0}
          />
          <Lane
            tone="blue"
            logo={<MetaLogo className="h-5 w-5" />}
            name="Meta"
            amount={`${AGENCY_AD_BUDGET_RANGE} a month`}
            detail="Your separately funded advertising budget"
            delay={1.1}
          />
        </div>
      </div>
    </motion.div>
  );

  const termsPanel = (
    <motion.div
      {...rise(0.28)}
      className={cx(`relative overflow-hidden rounded-2xl border pl-6 pr-5 sm:pl-7 ${deck ? 'py-4' : pc ? 'py-4 sm:py-5' : 'py-5'}`)}
      style={{ borderColor: 'rgba(20,168,119,0.4)', background: 'linear-gradient(160deg, #0c2620 0%, #0a1020 100%)' }}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ background: '#14A877' }} />
      <div className={cx("text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300 sm:text-[11px]")}>The terms</div>
      <ul className={cx(`list-none p-0 ${deck ? 'mt-2.5 space-y-2.5' : pc ? 'mt-2.5 space-y-2 sm:mt-3 sm:space-y-3.5' : 'mt-3 space-y-3.5'}`)}>
        {terms.map(({ Icon, title, body }) => (
          <li key={title} className={cx(`flex gap-3 ${pc ? 'items-center sm:items-start' : 'items-start'}`)}>
            <span
              className={cx(`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 ${
                pc ? 'sm:mt-0.5' : 'mt-0.5'
              }`)}
            >
              <Icon className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.25} aria-hidden="true" />
            </span>
            <span>
              <span className={cx("flex items-center gap-1.5 text-sm font-bold text-white sm:text-[15px]")}>
                {title}
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              </span>
              <span className={cx(`mt-0.5 text-[13px] leading-snug ${pc ? 'hidden sm:block' : 'block'}`)} style={{ color: MUTED }}>
                {body}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );

  // The optional prepay (/pitch): under the monthly option and smaller, a
  // payment alternative and never "six months all-in" (the brief).
  const prepayPanel = (
    <motion.div
      {...rise(0.32)}
      className="rounded-2xl border border-white/10 p-4"
      style={{ background: SURFACE }}
    >
      <div className={cx("text-[10px] font-bold uppercase tracking-[0.16em] text-violet-300 sm:text-[11px]")}>Optional payment route</div>
      <div className="mt-1.5 text-[15px] font-bold leading-snug text-white">
        Optional: {usd(AGENCY_RETAINER_PREPAY)} paid upfront for {AGENCY_RETAINER_TERM_MONTHS} months
      </div>
      <span className="mt-1 block text-[12.5px] leading-snug" style={{ color: MUTED }}>
        Receive {TERM_WORD} {usd(PREPAY_MONTHLY_CREDIT)} monthly fee credits, a{' '}
        {usd(AGENCY_PREPAY_SAVING)} saving versus {TERM_WORD} monthly minimums. The
        same rule applies each month: above {usd(PERFORMANCE_THRESHOLD)} of net attributed revenue, we bill{' '}
        {AGENCY_PERFORMANCE_PERCENT} of the difference that month. Advertising is funded separately.
      </span>
    </motion.div>
  );

  if (deck) {
    return (
      <div style={OUTFIT}>
        {cards}
        <div className={cx("mt-4 grid gap-4 lg:grid-cols-[1.45fr_1fr]")}>
          <motion.div {...rise(0.12)} className="flex">
            {explainPerformance && <PerformancePayExplainer compact sideBySide className="w-full" />}
          </motion.div>
          <div className="grid content-start gap-4">
            {moneyGoes}
            {prepay ? prepayPanel : termsPanel}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cx(`mx-auto max-w-6xl md:mt-14 ${feed ? 'mt-0' : pc ? 'mt-0 sm:mt-10' : 'mt-10'}`)} style={OUTFIT}>
      <p className={cx("text-center text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-400 sm:text-xs")}>
        What it costs
      </p>
      {headline}

      {cards}

      {/* The 10%, shown rather than described: one number a month, two
          example months. Not on the VSLs. */}
      {explainPerformance && (
        <motion.div {...rise(0.12)} className={cx("mt-5 lg:mt-6")}>
          <PerformancePayExplainer />
        </motion.div>
      )}

      <div className={cx(`grid gap-5 lg:mt-6 lg:grid-cols-[1.35fr_1fr] ${pc ? 'mt-4 sm:mt-5' : 'mt-5'}`)}>
        {moneyGoes}
        {termsPanel}
      </div>
    </div>
  );
}
