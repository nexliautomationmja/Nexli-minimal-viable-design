'use client';

// ---------------------------------------------------------------------------
// The booking questions one screen at a time, in front of Cal's form
// (Marcel, 2026-12-12: "the questions on mobile to answer feel overwhelming
// and can cause people to fall off. I like the step process better").
//
// After a time is chosen (QuickSlotPicker), these ask what Cal's form asks,
// a screen each, the way /roas does: tap answers move on by themselves. In
// Marcel's order (same day): role, revenue, website, and last of all name,
// email and phone, once they have put something in. Cal's one optional
// question, "What do you think is the main bottleneck?", is on that last
// page too, under the rest (Marcel, same day: "have the optional question
// show on the last question, show the required asterisks next to the
// required ones"): every box that must be filled has a *, the bottleneck
// says (optional).
// When they are done, VslBooking opens Cal's own form on that time with
// every answer filled in, so the last thing to do is tap Confirm, and the
// booking, its webhook and all that follows stay Cal's.
//
// What Cal asks comes from /api/cal/questions (the role and revenue answers
// word for word; the website only while it is on the form),
// FALLBACK if Cal can't be read. Anything the page already knows (a name,
// an email, the revenue from /roas) is not asked again.
//
// WHO CAN'T BOOK (Marcel, same day: "people under 750k ... can't book and
// those who aren't decision makers can't book the call"). Because these
// questions come before Cal's form, the steps stop there: revenue under the
// site's floor (revenueBelowFloor, the rule everything else uses) or "I'm
// not involved in decisions like this" ends on a thank-you, never the form.
// Neither screen says the number. "Partner, but others would weigh in" is a
// partner, and books. A mis-tap can be changed ("Change my answer").
//
// ON A DESKTOP the steps sit in VslBooking's panel beside a checklist, the
// card chrome drops (lg:), the answers take number keys (1, 2, 3...), and a
// typing step puts the cursor in its first box.
// ---------------------------------------------------------------------------
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, RotateCcw } from 'lucide-react';
import { Field, INPUT } from '@/components/tax-planning/fields';
import { toE164 } from '@/lib/contact-validation';
import { notADecisionMaker } from '@/lib/booking-gate';
import { revenueBelowFloor } from '@/lib/revenue-floor';

/** Cal's booking-question identifiers, as its form and the webhook use them. */
export const CAL_FIELD = {
  role: 'decision-maker',
  revenue: 'annual-revenue',
  website: 'Website-URL',
  bottleneck: 'main-bottleneck',
} as const;

export interface CalQuestions {
  role: string[];
  revenue: string[];
  website: { required: boolean } | null;
  /** "What do you think is the main bottleneck?", optional on Cal's form. */
  bottleneck: { required: boolean } | null;
}

/** The form as it was on 2026-12-12, for when Cal can't be read. */
export const FALLBACK_QUESTIONS: CalQuestions = {
  role: [
    "I'm the sole owner who makes all the decisions",
    "I'm a partner with authority",
    'Partner, but others would weigh in',
    "I'm not involved in decisions like this",
  ],
  revenue: ['Under $750K', '$750K-$1M', '$1M-$5M', '$5M+'],
  website: { required: true },
  bottleneck: { required: false },
};

export interface BookingAnswers {
  name: string;
  email: string;
  /** E.164, for Cal's phone question (its SMS reminders go to it). */
  phone: string;
  role: string;
  revenue: string;
  website: string;
  bottleneck: string;
}

export const EMPTY_ANSWERS: BookingAnswers = { name: '', email: '', phone: '', role: '', revenue: '', website: '', bottleneck: '' };

export type Step = 'role' | 'revenue' | 'website' | 'contact';

/** The steps' names in VslBooking's desktop checklist. */
export const STEP_LABEL: Record<Step, string> = {
  role: 'Your role',
  revenue: 'Firm revenue',
  website: 'Website',
  contact: 'Your details',
};


const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Why the website is asked (Marcel, 2026-12-12: "Give reasons why we need
 * the firm site"). Only what is true of the call: it is looked over first,
 * and the analysis is of their firm.
 */
const WEBSITE_REASONS = [
  'We look it over before the call, so the analysis is about your firm, not a generic checklist.',
  'It shows us what a business owner sees before they ever reach out to you.',
  'Nothing for you to prepare. We do the homework.',
];
/** What the phone is for, said where it is asked ("clearly for appointment reminders"). */
const PHONE_HINT = 'Only for your call: a text reminder before it, and the link to get ready.';
const BOTTLENECK_HINT = 'A line is plenty. We read it before the call.';
const BRAND = '#2563eb';

/** The steps still to ask, in order, given what is known. */
export function stepsFor(q: CalQuestions, known: Partial<BookingAnswers>): Step[] {
  const s: Step[] = ['role'];
  if (!known.revenue || !q.revenue.includes(known.revenue)) s.push('revenue');
  if (q.website) s.push('website');
  // Always last: the phone is always asked (Cal's reminders go to it), with
  // the name and email when they aren't known already.
  s.push('contact');
  return s;
}

const knowsContact = (a: Partial<BookingAnswers>) => !!a.name?.trim() && EMAIL_RE.test(a.email?.trim() ?? '');

/** Everything Cal's required questions need, so the form can open filled in. */
export function answersComplete(q: CalQuestions, a: BookingAnswers): boolean {
  return (
    !!a.name.trim() &&
    EMAIL_RE.test(a.email.trim()) &&
    !!a.phone &&
    q.role.includes(a.role) &&
    q.revenue.includes(a.revenue) &&
    (!q.website?.required || !!a.website.trim()) &&
    (!q.bottleneck?.required || !!a.bottleneck.trim())
  );
}

export default function BookingSteps({
  questions,
  initial,
  onDone,
  onProgress,
}: {
  questions: CalQuestions;
  /** What is already known; its steps are skipped. */
  initial: BookingAnswers;
  onDone: (answers: BookingAnswers) => void;
  /** The steps and where they are, for the desktop checklist. */
  onProgress?: (steps: Step[], index: number, stopped: boolean) => void;
}) {
  // Fixed when the steps start, so answering a question never removes it.
  const [steps] = useState(() => stepsFor(questions, initial));
  // Asked on the last page only when they weren't handed in.
  const [askContact] = useState(() => !knowsContact(initial));
  const [i, setI] = useState(0);
  const [a, setA] = useState<BookingAnswers>(initial);
  const [phoneText, setPhoneText] = useState(initial.phone);
  const [error, setError] = useState<string | null>(null);
  /** Where the steps stopped them: under the floor, or not a decision maker. */
  const [stopped, setStopped] = useState<'revenue' | 'role' | null>(null);
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const ids = { name: useId(), email: useId(), website: useId(), phone: useId(), bottleneck: useId() };
  const step = steps[i];
  const options = step === 'role' ? questions.role : step === 'revenue' ? questions.revenue : [];

  useEffect(() => {
    onProgress?.(steps, i, !!stopped);
  }, [steps, i, stopped, onProgress]);

  // A new step: the cursor in its first box on a desktop (on a phone that
  // would throw the keyboard up over the question), else on the question.
  useEffect(() => {
    if (!moved.current) return;
    const desktop = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;
    const box = desktop ? cardRef.current?.querySelector<HTMLInputElement>('input') : null;
    if (box) box.focus({ preventScroll: true });
    else headingRef.current?.focus({ preventScroll: true });
  }, [i, stopped]);

  const set = (k: keyof BookingAnswers, v: string) => setA((x) => ({ ...x, [k]: v }));
  const next = (answers = a) => {
    setError(null);
    moved.current = true;
    if (i + 1 < steps.length) setI(i + 1);
    else onDone(answers);
  };
  const pick = (k: 'role' | 'revenue', v: string) => {
    const answers = { ...a, [k]: v };
    setA(answers);
    window.setTimeout(() => {
      moved.current = true;
      if (k === 'role' && notADecisionMaker(v)) return setStopped('role');
      if (k === 'revenue' && revenueBelowFloor(v)) return setStopped('revenue');
      next(answers);
    }, 160);
  };

  // Number keys answer a tap question on a desktop: 1 for the first answer.
  useEffect(() => {
    if (!options.length || stopped) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > options.length) return;
      // Only while the steps are on screen.
      const r = cardRef.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault();
      pick(step as 'role' | 'revenue', options[n - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, options, stopped, a]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'website') {
      if (questions.website?.required && !a.website.trim()) return setError('Add your firm’s website.');
      return next({ ...a, website: a.website.trim() });
    }
    if (step === 'contact') {
      if (askContact && !a.name.trim()) return setError('Add your name.');
      if (askContact && !EMAIL_RE.test(a.email.trim())) return setError('Enter a valid email.');
      const phone = toE164(phoneText);
      if (!phone) return setError('Enter a 10-digit mobile number, or start with + for outside the US.');
      if (questions.bottleneck?.required && !a.bottleneck.trim()) return setError('Add the main bottleneck, in a line.');
      const answers = { ...a, name: a.name.trim(), email: a.email.trim(), phone, bottleneck: a.bottleneck.trim() };
      setA(answers);
      return next(answers);
    }
  };

  const changeAnswer = () => {
    setStopped(null);
    setCopied(false);
    moved.current = true;
  };

  // The page, for the person who does make the decision.
  const sharePage = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      if (navigator.share) {
        await navigator.share({ url, title: document.title });
        return;
      }
    } catch {
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* nothing to copy with: the button stays as it was */
    }
  };

  const question: Record<Step, string> = {
    role: 'What’s your role in the firm’s decision-making?',
    revenue: 'What does your firm bring in a year?',
    website: 'What’s your firm’s website?',
    contact: askContact ? 'Last step: who’s the call with?' : 'Last step: your mobile, for reminders',
  };

  const headingClass = 'text-pretty text-[1.25rem] text-white outline-none sm:text-2xl';
  const headingStyle = { fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif", fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' } as const;
  // A * beside every box that must be filled; the rest say (optional).
  // The * is for the eye; the input's required says it to a screen reader.
  const label = (text: string, required: boolean) => (
    <>
      {text}
      {required ? (
        <span aria-hidden="true" className="text-rose-300"> *</span>
      ) : (
        <span className="normal-case tracking-normal text-white/55"> (optional)</span>
      )}
    </>
  );
  const card =
    'mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left sm:p-6 lg:max-w-none lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0';

  if (stopped) {
    return (
      <div ref={cardRef} className={card} role="status">
        <h4 ref={headingRef} tabIndex={-1} className={headingClass} style={headingStyle}>
          {stopped === 'revenue' ? 'Thanks for being straight with us.' : 'This call is for the person who decides.'}
        </h4>
        <span className="mt-3 block text-[15px] leading-relaxed text-white/75">
          {stopped === 'revenue'
            ? 'Right now the Bottleneck Analysis is built for firms a little further along, so we can’t book this one. When your firm gets there, this page will still be here.'
            : 'The analysis ends with what we’d change at your firm, so it needs whoever makes that call there. Send them this page and they can pick a time.'}
        </span>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          {stopped === 'role' && (
            <button
              type="button"
              onClick={sharePage}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={{ backgroundColor: BRAND }}
            >
              <Link2 className="h-4 w-4" aria-hidden="true" /> {copied ? 'Link copied' : 'Send them this page'}
            </button>
          )}
          <button
            type="button"
            onClick={changeAnswer}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-white/70 underline decoration-white/30 underline-offset-2 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Change my answer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={cardRef} className={card}>
      <div className="mb-4 flex items-center gap-3">
        {i > 0 ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              moved.current = true;
              setI(i - 1);
            }}
            className="-ml-2 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-white/65 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
          </button>
        ) : null}
        <span className="ml-auto text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
          Question {i + 1} of {steps.length}
        </span>
        <span className="flex w-20 gap-1" aria-hidden="true">
          {steps.map((s, n) => (
            <span key={s} className={`h-1 flex-1 rounded-full ${n <= i ? 'bg-blue-500' : 'bg-white/[0.12]'}`} />
          ))}
        </span>
      </div>

      <h4 ref={headingRef} tabIndex={-1} className={headingClass} style={headingStyle}>
        {question[step]}
      </h4>

      {options.length > 0 && (
        <>
          <div
            role="group"
            aria-label={question[step]}
            className={`mt-5 grid gap-2.5 ${step === 'revenue' ? 'grid-cols-2' : 'lg:grid-cols-2'}`}
          >
            {options.map((opt, n) => {
              const on = a[step as 'role' | 'revenue'] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(step as 'role' | 'revenue', opt)}
                  className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base ${
                    step === 'revenue' ? 'justify-center text-center tabular-nums' : 'text-left'
                  } ${on ? 'border-transparent text-white' : 'border-white/15 bg-white/[0.04] text-white/90 hover:border-white/30'}`}
                  style={on ? { backgroundColor: BRAND } : undefined}
                >
                  {/* The key that picks it, on a desktop. */}
                  <kbd
                    aria-hidden="true"
                    className={`hidden h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[12px] font-bold lg:inline-flex ${
                      on ? 'border-white/40 text-white' : 'border-white/20 text-white/55'
                    }`}
                  >
                    {n + 1}
                  </kbd>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          <span className="mt-3 hidden text-[12px] text-white/55 lg:block">Tip: press 1 to {options.length} to answer.</span>
        </>
      )}

      {(step === 'website' || step === 'contact') && (
        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          {step === 'website' && (
            <>
              <ul className="space-y-2" aria-label="Why we ask">
                {WEBSITE_REASONS.map((r) => (
                  <li key={r} className="flex items-start gap-2.5 text-[14px] leading-snug text-white/75">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-400" aria-hidden="true" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <Field label={label('Website', !!questions.website?.required)} htmlFor={ids.website}>
                <input id={ids.website} required={!!questions.website?.required} inputMode="url" autoComplete="url" autoCapitalize="none" value={a.website} onChange={(e) => set('website', e.target.value)} className={`${INPUT} px-3.5`} placeholder="yourfirm.com" />
              </Field>
            </>
          )}
          {step === 'contact' && (
            <>
              {askContact && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <Field label={label('Your name', true)} htmlFor={ids.name}>
                    <input id={ids.name} required autoComplete="name" value={a.name} onChange={(e) => set('name', e.target.value)} className={`${INPUT} px-3.5`} placeholder="Jordan Lee" />
                  </Field>
                  <Field label={label('Email', true)} htmlFor={ids.email}>
                    <input id={ids.email} required type="email" inputMode="email" autoComplete="email" value={a.email} onChange={(e) => set('email', e.target.value)} className={`${INPUT} px-3.5`} placeholder="you@yourfirm.com" />
                  </Field>
                </div>
              )}
              <Field label={label('Mobile, for appointment reminders', true)} htmlFor={ids.phone} hint={PHONE_HINT}>
                <input id={ids.phone} required type="tel" inputMode="tel" autoComplete="tel" value={phoneText} onChange={(e) => setPhoneText(e.target.value)} className={`${INPUT} px-3.5`} placeholder="(555) 123-4567" />
              </Field>
              {questions.bottleneck && (
                <Field label={label('Your biggest bottleneck', questions.bottleneck.required)} htmlFor={ids.bottleneck} hint={BOTTLENECK_HINT}>
                  <textarea
                    id={ids.bottleneck}
                    required={questions.bottleneck.required}
                    rows={2}
                    maxLength={1000}
                    value={a.bottleneck}
                    onChange={(e) => set('bottleneck', e.target.value)}
                    className={`${INPUT.replace('font-bold', 'font-medium')} block resize-none px-3.5 leading-snug`}
                    placeholder="e.g. Too much compliance work, not enough planning clients"
                  />
                </Field>
              )}
            </>
          )}
          {error && (
            <div role="alert" className="text-sm font-semibold text-rose-300">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[15px] font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base"
            style={{ backgroundColor: BRAND }}
          >
            {i + 1 < steps.length ? 'Continue' : 'Book my call'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
}
