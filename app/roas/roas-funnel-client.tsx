'use client';

// ---------------------------------------------------------------------------
// /roas, three questions, one per screen (lib/roas-funnel):
//
//   1. Meta spend a month: Under $5K / $5K–$9K / $9K–$12K / $12K–$15K /
//      $15K+. Only $15K+ asks a follow-up, how much exactly.
//   2. Annual revenue, in the Bottleneck Analysis's own bands.
//   3. Name and email.
//   -> a firm that fits: the video page, which says the calculator is on
//      its way by email (GHL sends it)
//   -> anyone else: straight into the ROAS calculator, nothing said about a
//      cut-off
//
// (Marcel, 2026-12-12. Until then this page asked last month's leads,
// clients and fees and showed their numbers itself.)
//
// The server decides who fits (/api/forms/roas-funnel) and the page goes
// where it says. Meta's Lead fires only then, with the server's event id.
// ---------------------------------------------------------------------------
import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, Loader2, Lock, Mail, User } from 'lucide-react';
import FunnelLogo from '@/components/FunnelLogo';
import { OUTFIT } from '@/components/funnel/primitives';
import { GRADIENT_TEXT, HEADING, Kicker, MUTED } from '@/components/math/ui';
import { Field, INPUT } from '@/components/tax-planning/fields';
import { getAttribution } from '@/lib/attribution';
import { generateEventId, trackMetaEvent } from '@/lib/meta-events';
import { ROAS_CALCULATOR_PATH } from '@/lib/advisory-config';
import {
  MAX_AD_SPEND,
  OVER_15K_MIN,
  REVENUE_BANDS,
  ROAS_FUNNEL_CONTENT_NAME,
  ROAS_FUNNEL_WATCH_SENT_PATH,
  SPEND_BANDS,
  notAFitReason,
  writeHandoff,
  type RevenueBand,
  type SpendBandId,
} from '@/lib/roas-funnel';

type Step = 'spend' | 'revenue' | 'contact';
const STEPS: Step[] = ['spend', 'revenue', 'contact'];

const usd0 = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
/** Digits only, for the state; shown with commas. */
const digits = (v: string, max: number) => {
  const d = v.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return d && Number(d) > max ? String(max) : d;
};
const withCommas = (d: string) => (d ? Number(d).toLocaleString('en-US') : '');

export default function RoasFunnelClient() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('spend');
  const [band, setBand] = useState<SpendBandId | null>(null);
  const [exact, setExact] = useState('');
  const [revenue, setRevenue] = useState<RevenueBand | null>(null);
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [firm, setFirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const exactRef = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  const ids = {
    exact: useId(),
    name: useId(),
    email: useId(),
    firm: useId(),
  };

  useEffect(() => {
    trackMetaEvent('ViewContent', { content_name: ROAS_FUNNEL_CONTENT_NAME, content_category: 'Calculator' });
  }, []);

  // A new step: back to the top of it, and focus on its question, so a
  // screen reader hears it and a keyboard starts there. Not on first load.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const t = window.setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(t);
  }, [step]);

  const go = (s: Step) => {
    moved.current = true;
    setError(null);
    setStep(s);
  };

  const exactNumber = exact ? Number(exact) : null;

  const pickBand = (id: SpendBandId) => {
    setBand(id);
    setError(null);
    if (id === '15k-plus') {
      window.setTimeout(() => exactRef.current?.focus(), 50);
      return;
    }
    window.setTimeout(() => go('revenue'), 160);
  };

  const submitExact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exactNumber || exactNumber < OVER_15K_MIN) {
      return setError(`Enter ${usd0(OVER_15K_MIN)} or more, or pick a range above.`);
    }
    go('revenue');
  };

  const pickRevenue = (r: RevenueBand) => {
    setRevenue(r);
    window.setTimeout(() => go('contact'), 160);
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || !band || !revenue) return;
    if (!firstName.trim()) return setError('Add your first name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email.');
    setError(null);
    setSending(true);
    const eventId = generateEventId();
    try {
      const res = await fetch('/api/forms/roas-funnel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          email: email.trim(),
          firmName: firm.trim(),
          spendBand: band,
          spendExact: band === '15k-plus' ? exactNumber : null,
          revenue,
          event_id: eventId,
          attribution: getAttribution(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; qualified?: boolean };
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      // The server's answer; the page's own rule if it gave none.
      const fits = typeof data.qualified === 'boolean' ? data.qualified : notAFitReason(band, revenue) === null;
      writeHandoff({
        firstName: firstName.trim(),
        email: email.trim(),
        spendBand: band,
        spendExact: band === '15k-plus' ? exactNumber : null,
        revenue,
        qualified: fits,
      });
      if (fits) {
        trackMetaEvent('Lead', { content_name: ROAS_FUNNEL_CONTENT_NAME, content_category: 'Lead' }, eventId);
        // The video, with "your calculator is on its way" across the top.
        router.push(ROAS_FUNNEL_WATCH_SENT_PATH);
      } else {
        // Instant access: straight into the calculator.
        router.push(ROAS_CALCULATOR_PATH);
      }
      // The button stays on "Getting it ready" until the next page is up.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
      setSending(false);
    }
  };

  const stepIndex = STEPS.indexOf(step);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip text-white" style={{ backgroundColor: '#020617', ...OUTFIT }}>
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -right-32 -top-40 h-[560px] w-[560px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.13) 0%, transparent 70%)' }} />
          <div className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.10) 0%, transparent 70%)' }} />
          <div className="absolute -bottom-40 right-1/4 h-[480px] w-[480px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.10) 0%, transparent 70%)' }} />
        </div>

        <FunnelLogo />

        <div className="relative mx-auto max-w-2xl px-4 pb-14 pt-24 sm:px-6 md:pt-28">
          {step === 'spend' && (
            <div className="mb-8 sm:mb-10">
              <Kicker>Free ROAS calculator · CPA firms on Meta</Kicker>
              <h1 className="mt-3 text-pretty text-[2rem] sm:text-5xl" style={HEADING}>
                Your Meta ads bring in leads. <span className={GRADIENT_TEXT}>Do they bring in planning clients?</span>
              </h1>
              <span className="mt-4 block text-[15px] leading-relaxed sm:text-lg" style={{ color: MUTED }}>
                Three quick questions and the ROAS calculator is yours. Put in your cost per lead, show rate and
                close rate, and see what your Meta ads really return, best case to worst.
              </span>
            </div>
          )}

          <div className="mb-5 flex items-center gap-3">
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={() => go(STEPS[stepIndex - 1])}
                className="-ml-2 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-white/60 transition-colors hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
            ) : null}
            <span className="ml-auto text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">
              Step {stepIndex + 1} of {STEPS.length}
            </span>
            <span className="flex w-24 gap-1" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s} className={`h-1 flex-1 rounded-full ${i <= stepIndex ? 'bg-cyan-400' : 'bg-white/[0.12]'}`} />
              ))}
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {step === 'spend' && (
                <Card>
                  <Question refEl={headingRef}>How much does your firm spend on Meta ads a month?</Question>
                  <div role="group" aria-label="Monthly Meta ad spend" className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
                    {SPEND_BANDS.map((b, i) => (
                      <Choice
                        key={b.id}
                        selected={band === b.id}
                        onClick={() => pickBand(b.id)}
                        // Five answers in two columns: the last takes the row.
                        className={i === SPEND_BANDS.length - 1 ? 'col-span-2' : ''}
                      >
                        {b.label}
                      </Choice>
                    ))}
                  </div>
                  {band === '15k-plus' && (
                    <form onSubmit={submitExact} noValidate className="mt-6">
                      <Field label="About how much a month?" htmlFor={ids.exact}>
                        <MoneyInput
                          id={ids.exact}
                          inputRef={exactRef}
                          value={exact}
                          onChange={(v) => setExact(digits(v, MAX_AD_SPEND))}
                          placeholder="20,000"
                        />
                      </Field>
                      <ErrorLine error={error} />
                      <NextButton className="mt-4">Continue</NextButton>
                    </form>
                  )}
                </Card>
              )}

              {step === 'revenue' && (
                <Card>
                  <Question refEl={headingRef}>What does your firm bring in a year?</Question>
                  <span className="mt-2 block text-sm leading-relaxed text-white/60">Annual revenue, roughly.</span>
                  <div role="group" aria-label="Annual revenue" className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
                    {REVENUE_BANDS.map((r) => (
                      <Choice key={r} selected={revenue === r} onClick={() => pickRevenue(r)}>
                        {r}
                      </Choice>
                    ))}
                  </div>
                </Card>
              )}

              {step === 'contact' && (
                <Card>
                  <Question refEl={headingRef}>Your ROAS calculator is ready.</Question>
                  <span className="mt-2 block text-sm leading-relaxed text-white/60">Who&rsquo;s it for?</span>
                  <form onSubmit={submitContact} noValidate className="mt-6 space-y-4">
                    <Field label="First name" htmlFor={ids.name}>
                      <IconInput icon={User}>
                        <input
                          id={ids.name}
                          autoComplete="given-name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className={`${INPUT} pl-10 pr-3`}
                          placeholder="Jordan"
                        />
                      </IconInput>
                    </Field>
                    <Field label="Email" htmlFor={ids.email}>
                      <IconInput icon={Mail}>
                        <input
                          id={ids.email}
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={`${INPUT} pl-10 pr-3`}
                          placeholder="you@yourfirm.com"
                        />
                      </IconInput>
                    </Field>
                    <Field label={<>Firm name <span className="normal-case tracking-normal text-white/55">(optional)</span></>} htmlFor={ids.firm}>
                      <IconInput icon={Building2}>
                        <input
                          id={ids.firm}
                          autoComplete="organization"
                          value={firm}
                          onChange={(e) => setFirm(e.target.value)}
                          className={`${INPUT} pl-10 pr-3`}
                          placeholder="Your firm"
                        />
                      </IconInput>
                    </Field>
                    <ErrorLine error={error} />
                    <NextButton disabled={sending}>
                      {sending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Getting it ready
                        </>
                      ) : (
                        'Get my ROAS calculator'
                      )}
                    </NextButton>
                    <span className="flex items-center justify-center gap-1.5 text-xs text-white/55">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" /> We never share your email.
                    </span>
                  </form>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>

          <footer className="mt-14 border-t border-white/10 pt-6">
            <span className="block text-xs leading-relaxed text-white/55">
              The calculator is arithmetic on the numbers you enter, not a forecast or a promise of any result.
              Your costs depend on your market, your offer, your creative and the ad platform.{' '}
              <a href="/privacy" className="underline decoration-white/30 underline-offset-2 hover:text-white">
                Privacy
              </a>
            </span>
            <span className="mt-4 block text-xs font-semibold text-white/55">
              Built by <span className="font-black tracking-tight text-white/60">Nexli</span>
            </span>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}

// ── Pieces ──────────────────────────────────────────────────────────────────

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#101c33] via-[#0a1020] to-[#0b1f28] px-5 py-7 sm:px-8 sm:py-9">
      {children}
    </div>
  );
}

function Question({ children, refEl }: { children: React.ReactNode; refEl: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <h2 ref={refEl} tabIndex={-1} className="text-pretty text-[1.5rem] outline-none sm:text-[1.9rem]" style={{ ...HEADING, lineHeight: 1.15 }}>
      {children}
    </h2>
  );
}

function Choice({
  children,
  selected,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  selected: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${className} min-h-[60px] cursor-pointer rounded-2xl border px-3 py-3 text-center text-base font-bold tabular-nums transition-colors sm:min-h-[68px] sm:text-lg ${
        selected
          ? 'border-cyan-400/70 bg-cyan-400/[0.12] text-white'
          : 'border-white/12 bg-white/[0.04] text-white/90 hover:border-white/25 hover:bg-white/[0.07]'
      }`}
    >
      {children}
    </button>
  );
}

function MoneyInput({
  id,
  value,
  onChange,
  placeholder,
  inputRef,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-white/45 sm:text-[17px]" aria-hidden="true">
        $
      </span>
      <input
        id={id}
        ref={inputRef}
        inputMode="numeric"
        autoComplete="off"
        value={withCommas(value)}
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT} pl-8 pr-3`}
        placeholder={placeholder}
      />
    </div>
  );
}

function IconInput({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" aria-hidden="true" />
      {children}
    </div>
  );
}

function NextButton({ children, disabled = false, className = '' }: { children: React.ReactNode; disabled?: boolean; className?: string }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={`inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-700 px-5 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-blue-500/25 transition-opacity disabled:opacity-60 sm:text-base ${className}`}
    >
      {children}
      {!disabled && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}

function ErrorLine({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <div role="alert" className="mt-3 text-sm font-semibold text-rose-300">
      {error}
    </div>
  );
}
