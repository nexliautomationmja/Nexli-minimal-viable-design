'use client';

// ---------------------------------------------------------------------------
// The value stack under the VSL's Book button (Marcel, 2026-12-11; shipped
// the same day after he saw it on screenshots). What the Bottleneck Analysis would cost to hire out, each
// price struck through, then free. Marcel liked the first version and asked
// for it to stand out: "do the shimmer on this ... animated check marks".
//
// HOW IT MOVES, once, when it scrolls into view: each row comes in, its
// check pops and draws itself, then a red slash cuts its price; the total
// is cut last and FREE pops in. After that only two things keep moving:
// the rim (the Book button's turning green rim, .rim-spin) and a light that
// sweeps across FREE every few seconds. Both stop under reduced motion
// (.rim-spin in globals.css; MotionConfig below for the rest).
//
// THE PRICES ARE THE LOW END OF PUBLISHED RATES, so the strike-throughs hold
// up if anyone checks (searched 2026-12-11):
//   - a small-business marketing audit from an independent consultant runs
//     about $1,000-$5,000 (webtonic.io, christopholivierconsulting.com);
//   - a consultative website / conversion review about $500-$2,500
//     (CRO-audit and website-audit pricing guides);
//   - a sales-process review: no clean benchmark, so priced like the
//     website review.
// Never raise them past those ranges, and keep the label "to hire this
// out" rather than "real value": it is what the market charges, not a
// price we have ever sold it at.
//
// Rows 1-3 are the three places the copy names publicly; the rest stay for
// the call, and the last row says so without listing them.
// ---------------------------------------------------------------------------

import { MotionConfig, motion, type Variants } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { VSL_CALL_MINUTES, VSL_CALL_NAME } from '@/lib/demo-config';

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

const ROWS: { title: string; what: string; price: number | null }[] = [
  {
    title: 'Client acquisition review',
    what: 'Where your new clients come from today, and where they slip away.',
    price: 1500,
  },
  {
    title: 'First-impression review',
    what: 'What a business owner sees of your firm before they ever call.',
    price: 750,
  },
  {
    title: 'Sales process review',
    what: 'From first conversation to signed engagement letter.',
    price: 750,
  },
  {
    title: 'And a few more we keep for the call',
    what: 'The ones that tend to give owners the most insight into their own firm.',
    price: null,
  },
];

const TOTAL = ROWS.reduce((n, r) => n + (r.price ?? 0), 0);

const GREEN = '#4ade80';
const SLASH = '#f87171';

// The timeline, in seconds from the moment the box is in view.
const STEP = 0.22;
const rowAt = (i: number) => 0.1 + i * STEP;
const TOTAL_AT = rowAt(ROWS.length) + 0.25;
const FREE_AT = TOTAL_AT + 0.45;

const row = (i: number): Variants => ({
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { delay: rowAt(i), duration: 0.4, ease: 'easeOut' } },
});
const pop = (at: number): Variants => ({
  hidden: { scale: 0 },
  show: { scale: 1, transition: { delay: at, type: 'spring', stiffness: 420, damping: 16 } },
});
const draw = (at: number): Variants => ({
  hidden: { pathLength: 0 },
  show: { pathLength: 1, transition: { delay: at, duration: 0.35, ease: 'easeOut' } },
});
const slash = (at: number): Variants => ({
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { delay: at, duration: 0.28, ease: 'easeOut' } },
});
const dim = (at: number): Variants => ({
  hidden: { color: 'rgba(255,255,255,0.92)' },
  show: { color: 'rgba(255,255,255,0.7)', transition: { delay: at, duration: 0.3 } },
});

function Check({ at }: { at: number }) {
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
          variants={draw(at + 0.12)}
        />
      </svg>
    </motion.span>
  );
}

/** A price, read out normally to a screen reader, cut on screen. */
function Struck({ value, at, big = false }: { value: number; at: number; big?: boolean }) {
  return (
    <span className={`relative inline-block whitespace-nowrap tabular-nums ${big ? 'text-[17px] font-black' : 'text-[14px] font-bold'}`}>
      <span className="sr-only">Normally {usd(value)}.</span>
      <motion.span aria-hidden="true" variants={dim(at)}>
        {usd(value)}
      </motion.span>
      <motion.span
        aria-hidden="true"
        variants={slash(at)}
        className="pointer-events-none absolute left-[-6%] top-[52%] h-[2px] w-[112%] origin-left -rotate-[6deg] rounded-full"
        style={{ background: SLASH, boxShadow: '0 0 6px rgba(248,113,113,0.45)' }}
      />
    </span>
  );
}

export default function VslValueStack() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        aria-label={`What the ${VSL_CALL_NAME} would cost to hire out`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.35 }}
        className="relative mx-auto mt-6 w-full max-w-md text-left sm:mt-7"
      >
        {/* The glow it sits in. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-5 rounded-[2rem] opacity-70 blur-2xl"
          style={{ background: 'radial-gradient(60% 55% at 50% 40%, rgba(34,197,94,0.22), transparent 70%)' }}
        />

        {/* The rim: the Book button's turning green light, round the whole box. */}
        <div className="relative overflow-hidden rounded-2xl p-[1.5px] shadow-2xl shadow-black/50">
          <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[230%] -translate-x-1/2 -translate-y-1/2">
            <span
              className="rim-spin absolute inset-0"
              style={{
                background:
                  'conic-gradient(from 0deg at 50% 50%, rgba(74,222,128,0.08) 0deg, #4ade80 40deg, rgba(74,222,128,0.08) 100deg, rgba(74,222,128,0.08) 180deg, #22c55e 220deg, rgba(74,222,128,0.08) 280deg)',
              }}
            />
          </span>

          <div
            className="relative overflow-hidden rounded-[14.5px]"
            style={{ background: 'linear-gradient(180deg, #0a1c14 0%, #060d18 42%, #050a16 100%)' }}
          >
            {/* Header */}
            <div className="relative px-4 pb-3 pt-4 sm:px-5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(74,222,128,0.7), transparent)' }}
              />
              <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: GREEN }}>
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                What&rsquo;s in your {VSL_CALL_NAME}
              </div>
              <div className="mt-1 text-[12.5px]" style={{ color: 'rgba(255,255,255,0.62)' }}>
                {VSL_CALL_MINUTES} minutes, one-on-one, on video.
              </div>
            </div>

            {/* What's in it */}
            <ul className="px-4 sm:px-5">
              {ROWS.map((r, i) => (
                <motion.li
                  key={r.title}
                  variants={row(i)}
                  className="flex items-start gap-3 border-t py-3"
                  style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                >
                  <Check at={rowAt(i) + 0.1} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold leading-snug text-white">{r.title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug" style={{ color: 'rgba(255,255,255,0.62)' }}>
                      {r.what}
                    </span>
                  </span>
                  <span className="shrink-0 pt-0.5">
                    {r.price ? (
                      <Struck value={r.price} at={rowAt(i) + 0.45} />
                    ) : (
                      <span
                        className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em]"
                        style={{ color: GREEN, background: 'rgba(74,222,128,0.12)' }}
                      >
                        Included
                      </span>
                    )}
                  </span>
                </motion.li>
              ))}
            </ul>

            {/* The total, cut last */}
            <div
              className="flex items-center justify-between gap-3 border-t px-4 py-3 sm:px-5"
              style={{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.025)' }}
            >
              <span className="text-[13px] font-semibold" style={{ color: 'rgba(255,255,255,0.75)' }}>
                To hire this out
              </span>
              <Struck value={TOTAL} at={TOTAL_AT} big />
            </div>

            {/* FREE, with a light sweeping across it */}
            <div
              className="relative flex items-center justify-between gap-3 overflow-hidden px-4 py-4 sm:px-5"
              style={{
                background: 'linear-gradient(90deg, rgba(22,163,74,0.28), rgba(34,197,94,0.12) 60%, rgba(34,197,94,0.2))',
                borderTop: '1px solid rgba(74,222,128,0.35)',
              }}
            >
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-[20deg]"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)' }}
                variants={{
                  hidden: { x: '-150%' },
                  show: {
                    x: ['-150%', '420%'],
                    transition: { delay: FREE_AT + 0.4, duration: 1.1, ease: 'easeInOut', repeat: Infinity, repeatDelay: 2.6 },
                  },
                }}
              />
              <span className="relative text-[14px] font-black uppercase tracking-[0.14em] text-white">Yours today</span>
              <motion.span
                className="relative text-[30px] font-black leading-none"
                style={{ color: GREEN, textShadow: '0 0 22px rgba(74,222,128,0.55)' }}
                variants={{
                  hidden: { opacity: 0, scale: 0.6 },
                  show: { opacity: 1, scale: 1, transition: { delay: FREE_AT, type: 'spring', stiffness: 360, damping: 13 } },
                }}
              >
                FREE
              </motion.span>
            </div>

            <p className="px-4 pb-3.5 pt-2.5 text-[11px] leading-snug sm:px-5" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Prices are typical published rates for an independent marketing audit, website review and sales
              consultation.
            </p>
          </div>
        </div>
      </motion.section>
    </MotionConfig>
  );
}
