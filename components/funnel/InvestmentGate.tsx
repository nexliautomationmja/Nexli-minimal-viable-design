'use client';

// ---------------------------------------------------------------------------
// One question before the calendar on /roas/watch (lib/roas-funnel).
//
// The video ends "click See if your firm qualifies below, answer questions
// about your firm. If it's a fit, you'll pick a time." The calculator has
// already asked their ad spend and revenue, and Cal's form asks their role,
// so this asks the one thing left: is the investment in range.
//
// FRAMED AS A VALUE STACK (Marcel, 2026-12-11: "Do the value stack of
// website, portal, funnel, ads management, creative direction, scripting,
// all included then show the 10k a month and have them answer after that").
// Six rows, each "Included", then the one price, $10,000 a month, then the
// question. Just the monthly fee, as he asked: no performance-pay rule here
// (the video names it and the call walks through it). One small line under
// the price keeps the ad budget separate, so a firm already spending $9K+ on
// Meta never reads $10,000 as their ad spend being included.
//
// The rows say only what is sold: each one's words come from AGENCY_INCLUDED
// in lib/agency-offer (the list /booking-confirmed-b and the library show).
// No dollar value per row: a struck-through "to hire this out" price needs
// a published low-end rate behind it, as VslValueStack's do.
//
//   Yes / Yes, once I talk to my partners  -> the calendar
//   Not right now                          -> a thank-you, no calendar
//
// The answer is kept in this browser (the funnel's handoff) and rides on the
// booking as Cal metadata, so it lands on the GHL contact's booking note.
// ---------------------------------------------------------------------------
import { useEffect, useId, useRef, useState } from 'react';
import { MotionConfig, motion, type Variants } from 'framer-motion';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { AGENCY_RETAINER_MONTHLY, usd } from '@/lib/agency-offer';
import { readHandoff, writeHandoff, type InvestmentAnswer } from '@/lib/roas-funnel';

const OUTFIT = "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif";
const GREEN = '#4ade80';

/** Marcel's six, in his order. Descriptions from AGENCY_INCLUDED. */
const STACK: Array<{ title: string; what: string }> = [
  { title: 'Website', what: 'A custom website on your own domain, built to show you as the planning firm.' },
  {
    title: 'Client portal',
    what: 'Branded, with e-signed engagement letters, tax organizers, invoicing and secure messaging.',
  },
  { title: 'Funnel', what: 'A qualifier, booking and automated follow-up, so qualified owners land on your calendar.' },
  { title: 'Ads management', what: 'Your Meta campaigns, built, run and reported on.' },
  {
    title: 'Creative direction',
    what: 'Your own AI avatar, cast for your firm, and fresh creative typically every 7 to 14 days.',
  },
  { title: 'Scripting', what: 'Every ad and video written for you. You never film or write a thing.' },
];

// Once, when the stack scrolls into view: each row comes in and its check
// pops and draws itself, then the price. Still under reduced motion.
const STEP = 0.16;
const rowAt = (i: number) => 0.1 + i * STEP;
const PRICE_AT = rowAt(STACK.length) + 0.2;
const rowIn = (at: number): Variants => ({
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { delay: at, duration: 0.35, ease: 'easeOut' } },
});
const pop = (at: number): Variants => ({
  hidden: { scale: 0 },
  show: { scale: 1, transition: { delay: at, type: 'spring', stiffness: 420, damping: 16 } },
});
const draw = (at: number): Variants => ({
  hidden: { pathLength: 0 },
  show: { pathLength: 1, transition: { delay: at, duration: 0.3, ease: 'easeOut' } },
});

function StackCheck({ at }: { at: number }) {
  return (
    <motion.span
      variants={pop(at)}
      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
      style={{ background: 'rgba(74,222,128,0.16)', boxShadow: 'inset 0 0 0 1px rgba(74,222,128,0.45), 0 0 14px rgba(74,222,128,0.25)' }}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
        <motion.path
          d="M20 6 9 17l-5-5"
          stroke={GREEN}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={draw(at + 0.1)}
        />
      </svg>
    </motion.span>
  );
}

/** The six pieces, then the price. */
function IncludedStack() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        className="relative mx-auto mt-6 w-full max-w-lg text-left"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-5 rounded-[2rem] opacity-60 blur-2xl"
          style={{ background: 'radial-gradient(60% 55% at 50% 40%, rgba(34,197,94,0.18), transparent 70%)' }}
        />
        {/* The green rim the Book button and Better Clients' stack wear. */}
        <div className="relative overflow-hidden rounded-2xl p-[1.5px] shadow-2xl shadow-black/50">
          <span className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[280%] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
            <span
              className="rim-spin absolute inset-0"
              style={{ background: 'conic-gradient(from 0deg at 50% 50%, rgba(187,247,208,0.9), rgba(20,83,45,0.6), rgba(187,247,208,0.9), rgba(20,83,45,0.6), rgba(187,247,208,0.9))' }}
            />
          </span>
          <div className="relative rounded-[calc(1rem-1.5px)] bg-[#06120d]">
            <ul aria-label="Included" className="divide-y divide-white/[0.06]">
              {STACK.map((r, i) => (
                <motion.li key={r.title} variants={rowIn(rowAt(i))} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                  <StackCheck at={rowAt(i) + 0.05} />
                  {/* "Included" on the title's line, so the description has the
                      row's whole width on a phone. */}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-[15px] font-bold text-white">{r.title}</span>
                      <span className="shrink-0 text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: GREEN }}>
                        Included
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-white/60">{r.what}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
            <motion.div
              variants={rowIn(PRICE_AT)}
              className="border-t border-green-400/25 bg-green-500/[0.07] px-4 py-4 text-center sm:px-5"
            >
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">All of it, done for you</span>
              <span className="mt-1 block tabular-nums text-white" style={{ fontFamily: OUTFIT, fontWeight: 900, letterSpacing: '-0.02em' }}>
                <span className="text-[2.1rem] leading-none sm:text-[2.5rem]">{usd(AGENCY_RETAINER_MONTHLY)}</span>
                <span className="ml-1 text-lg font-bold text-white/70">/month</span>
              </span>
              <span className="mt-2 block text-[12px] leading-snug text-white/55">
                No setup fee. Your ad budget stays separate, paid straight to Meta on your own card.
              </span>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const ANSWERS: Array<{ id: InvestmentAnswer; label: string }> = [
  { id: 'yes', label: 'Yes, it’s in range' },
  { id: 'partners', label: 'Yes, once I talk to my partners' },
  { id: 'not-now', label: 'Not right now' },
];

/**
 * Each answer is the page's green Book button, turning rim and all (Marcel,
 * 2026-12-12: "make same shimmer green button"). The same pieces as
 * GreenBookCta in components/VslFunnel: green-700 fill, a light-to-dark
 * green conic rim on rim-spin (still under reduced motion), as a button
 * across the column instead of a link.
 *
 * "Not right now" is the same button in red (Marcel, 2026-12-12: "Make the
 * not right now red actually"). red-700 fill, red-600 on hover: white on
 * either reads at this size.
 */
const TONE = {
  green: {
    shadow: 'shadow-green-600/30',
    fill: 'bg-green-700 group-hover:bg-green-600',
    rim: 'conic-gradient(from 0deg at 50% 50%, #bbf7d0, #14532d, #bbf7d0, #14532d, #bbf7d0)',
  },
  red: {
    shadow: 'shadow-red-600/30',
    fill: 'bg-red-700 group-hover:bg-red-600',
    rim: 'conic-gradient(from 0deg at 50% 50%, #fecaca, #7f1d1d, #fecaca, #7f1d1d, #fecaca)',
  },
} as const;

function ShimmerAnswer({ label, onClick, tone = 'green' }: { label: string; onClick: () => void; tone?: keyof typeof TONE }) {
  const t = TONE[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex w-full cursor-pointer overflow-hidden rounded-full p-[2px] shadow-xl ${t.shadow} transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]`}
    >
      <span className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
        <span className="rim-spin absolute inset-0" style={{ background: t.rim }} />
      </span>
      <span className={`relative z-10 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full ${t.fill} px-6 py-3 text-base font-bold text-white transition-colors sm:text-lg`}>
        {label}
        <ArrowRight size={20} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </button>
  );
}

function remember(answer: InvestmentAnswer | undefined) {
  const h = readHandoff();
  if (h) writeHandoff({ ...h, investment: answer });
}

export default function InvestmentGate({ children }: { children: React.ReactNode }) {
  const [answer, setAnswer] = useState<InvestmentAnswer | null>(null);
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Someone coming back who already said yes goes straight to the calendar.
  useEffect(() => {
    const prior = readHandoff()?.investment;
    if (prior === 'yes' || prior === 'partners') setAnswer(prior);
  }, []);

  const choose = (a: InvestmentAnswer) => {
    remember(a);
    setAnswer(a);
  };
  const reset = () => {
    remember(undefined);
    setAnswer(null);
    window.setTimeout(() => headingRef.current?.focus(), 0);
  };

  if (answer === 'yes' || answer === 'partners') {
    return (
      <>
        <div className="mx-auto mb-5 flex max-w-xl items-center justify-center gap-2 text-[13px] text-white/60 sm:mb-6 sm:text-sm">
          <Check className="h-4 w-4 shrink-0 text-green-400" aria-hidden="true" />
          <span>
            {answer === 'partners' ? 'In range once you talk to your partners.' : 'In range.'}{' '}
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer font-semibold text-white/75 underline decoration-white/30 underline-offset-2 hover:text-white"
            >
              Change
            </button>
          </span>
        </div>
        {children}
      </>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-7 text-center sm:px-10 sm:py-10">
        {answer === 'not-now' ? (
          <div role="status">
            <h3
              ref={headingRef}
              tabIndex={-1}
              className="text-balance text-[1.3rem] text-white outline-none sm:text-2xl"
              style={{ fontFamily: OUTFIT, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' }}
            >
              Thanks for being straight with us.
            </h3>
            <span className="mx-auto mt-3 block max-w-md text-[15px] leading-relaxed text-white/70">
              When the timing is right, this page will still be here. The ROAS calculator we emailed you is
              yours to keep.
            </span>
            <button
              type="button"
              onClick={reset}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Change my answer
            </button>
          </div>
        ) : (
          <div role="group" aria-labelledby={headingId}>
            <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-400 sm:text-xs">
              Before you pick a time
            </span>
            {/* Spans, not p, for any text: globals.css colours paragraphs over text-* classes. */}
            <span
              className="mt-3 block text-balance text-[1.3rem] text-white sm:text-2xl md:text-3xl"
              style={{ fontFamily: OUTFIT, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              Everything we build and run for you
            </span>
            <IncludedStack />
            <h3
              id={headingId}
              ref={headingRef}
              tabIndex={-1}
              className="mt-8 text-balance text-[1.2rem] text-white outline-none sm:text-2xl"
              style={{ fontFamily: OUTFIT, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' }}
            >
              Is {usd(AGENCY_RETAINER_MONTHLY)} a month in range for your firm?
            </h3>
            <div className="mx-auto mt-5 grid max-w-md gap-3">
              {ANSWERS.map((a) => (
                <ShimmerAnswer
                  key={a.id}
                  label={a.label}
                  tone={a.id === 'not-now' ? 'red' : 'green'}
                  onClick={() => choose(a.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
