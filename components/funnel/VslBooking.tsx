'use client';

// ---------------------------------------------------------------------------
// The calendar on the VSLs (Marcel, 2026-11-19). It sat under the pricing
// until 2026-12-01, when the price moved to the educational library.
//
// WHY IT IS HERE. The path used to be VSL → "See If Your Firm Qualifies" →
// a five-step qualifier on another page → the calendar on a third. Firms
// that could afford the work were falling out between the pages. Now every
// button on the VSL scrolls to #book, this calendar,
// and Cal's own booking form (the questions are on the event type in Cal;
// see VSL_CAL_LINK in lib/demo-config) is the only thing to fill in.
//
// WHO RECORDS THE BOOKING. Not this component. A visitor here has no lead
// row and no session cookie, so there is nothing to authenticate a POST
// with, and an open endpoint would let anyone write bookings into GHL. Cal
// sends a signed webhook for every booking on the event type, and
// app/api/cal/booking does the database row, GHL and the CAPI events.
//
// WHAT THIS DOES SEND. Metadata Cal stores on the booking and hands back in
// that webhook: which VSL it was (angle), the visitor's Meta identifiers
// and UTMs, and the ids of the Schedule and Lead events the pixel fires
// here, so the server's CAPI copies deduplicate against them. Lead matters:
// it is the event the campaigns optimise for, and the qualifier that used
// to fire it is no longer in the path.
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, CalendarCheck, Check, Globe2, Loader2 } from 'lucide-react';
import InlineCalEmbed from '@/components/InlineCalEmbed';
import QuickSlotPicker, { type PickedSlot } from '@/components/funnel/QuickSlotPicker';
import BookingSteps, {
  CAL_FIELD,
  EMPTY_ANSWERS,
  FALLBACK_QUESTIONS,
  STEP_LABEL,
  answersComplete,
  stepsFor,
  type BookingAnswers,
  type CalQuestions,
  type Step,
} from '@/components/funnel/BookingSteps';
import { captureAttribution } from '@/lib/attribution';
import { generateEventId, trackMetaEvent } from '@/lib/meta-events';
import { vslSessionId } from '@/lib/meta-high-intent';
import {
  AFTER_BOOKING_PATH,
  BOOKED_PARAM,
  VSL_BOOKING_CONTENT_NAME,
  VSL_CALL_NAME,
  VSL_CAL_LINK,
} from '@/lib/demo-config';
import { ANGLE_PARAM, ROAS_BONUS_PARAM, isVslAngle, vslIncludesRoasCalculator } from '@/lib/advisory-config';

interface Prepared {
  metadata: Record<string, string>;
  scheduleEventId: string;
  leadEventId: string;
  timeZone: string;
  name: string;
  email: string;
  /** Booking-question prefills by Cal identifier (prefill().fields). */
  fields: Record<string, string>;
}

/**
 * What a page can change about its calendar. All optional; with none,
 * the calendar behaves exactly as it does on /better-clients.
 * /roas/watch (lib/roas-funnel) is the page that passes them.
 */
export interface VslBookingOptions {
  /**
   * "Included when you book: our ROAS calculator", and ?roas=1 on the way
   * to the library. Defaults to the angle's own (agency only). Off on
   * /roas/watch: they have just used it.
   */
  roasBonus?: boolean;
  /**
   * Meta's Lead at booking, in the browser and from the Cal webhook. On by
   * default. Off where the page already fired the person's one Lead (the
   * ROAS funnel, when they qualified): the booking still sends Schedule,
   * and the webhook skips its Lead (metadata skip_lead=1).
   */
  leadOnBooking?: boolean;
  /** More Cal metadata, read once, when the calendar mounts. */
  extraMetadata?: () => Record<string, string>;
  /**
   * What to prefill Cal's form with, read when it mounts: a name, an email,
   * and any booking question by its Cal identifier (`annual-revenue`).
   */
  prefill?: () => { name?: string; email?: string; fields?: Record<string, string> };
  /**
   * The quick picker in front of Cal (components/funnel/QuickSlotPicker):
   * days and times on one phone screen, then Cal's form opened straight on
   * the chosen time. Off by default; /roas/watch turns it on (Marcel,
   * 2026-12-12). Falls back to Cal's full calendar on its own.
   */
  quickPicker?: boolean;
  /**
   * With the quick picker: Cal's questions one screen at a time after the
   * time is chosen (components/funnel/BookingSteps), then Cal's form opens
   * with every answer filled in, scrolled to its Confirm button (Marcel,
   * 2026-12-12: "I like the step process better").
   */
  stepQuestions?: boolean;
}

/** "Eastern Time (America/New_York)", or the bare IANA id if the browser
 *  cannot name it. */
function describeTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return '';
    const long = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longGeneric' })
      .formatToParts(new Date())
      .find((p) => p.type === 'timeZoneName')?.value;
    return long && long !== tz ? `${long} (${tz.replace(/_/g, ' ')})` : tz.replace(/_/g, ' ');
  } catch {
    return '';
  }
}

export default function VslBooking({ angle, options }: { angle: string; options?: VslBookingOptions }) {
  // The Agency VSL's booking includes the ROAS calculator (Marcel,
  // 2026-11-29): said under the heading, handed over on the confirmation
  // page (?roas=1). See vslIncludesRoasCalculator in lib/advisory-config.
  const roas = options?.roasBonus ?? vslIncludesRoasCalculator(angle);
  const leadOnBooking = options?.leadOnBooking !== false;
  // Read once, at mount, like everything else Cal is handed.
  const optionsRef = useRef(options);
  // Built after mount: the event ids must be stable for the life of the
  // embed (Cal reads its config once), and attribution and the time zone
  // only exist in the browser.
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  // The quick picker: the time chosen in it, or Cal's full calendar instead
  // (no times, or "See more dates"). Each pick mounts a fresh Cal embed under
  // its own namespace, so a changed time never stacks a second listener.
  const [picked, setPicked] = useState<PickedSlot | null>(null);
  const [fullCalendar, setFullCalendar] = useState(!options?.quickPicker);
  const [mounts, setMounts] = useState(0);
  const [booked, setBooked] = useState(false);
  const pickedRef = useRef<HTMLDivElement>(null);
  const pickerTopRef = useRef<HTMLDivElement>(null);
  const firstPick = useRef(true);
  // The step questions: what Cal's form asks (fetched; FALLBACK_QUESTIONS
  // until then or if Cal can't be read), and the answers once given.
  const stepQuestions = !!options?.stepQuestions && !!options?.quickPicker;
  const [questions, setQuestions] = useState<CalQuestions>(FALLBACK_QUESTIONS);
  const [answers, setAnswers] = useState<BookingAnswers | null>(null);
  // The booking made from the steps, no Confirm (Marcel, 2026-12-12: "as
  // soon as they push through their info it should take them right to the
  // educational library page"): app/api/cal/book makes it with Cal's API.
  // 'fallback' is Cal's own form, filled in, if that ever fails; 'stopped'
  // is the server's gate saying no.
  const [bookState, setBookState] = useState<'idle' | 'booking' | 'done' | 'fallback' | 'stopped'>('idle');
  const [notice, setNotice] = useState<string | null>(null);
  // Where the steps are, for the desktop checklist.
  const [progress, setProgress] = useState<{ steps: Step[]; index: number; stopped: boolean } | null>(null);
  const onProgress = useCallback((steps: Step[], index: number, stopped: boolean) => setProgress({ steps, index, stopped }), []);

  useEffect(() => {
    if (!stepQuestions) return;
    let cancelled = false;
    fetch('/api/cal/questions')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: Partial<CalQuestions> & { ok?: boolean } | null) => {
        if (cancelled || !j?.ok) return;
        setQuestions({
          role: j.role?.length ? j.role : FALLBACK_QUESTIONS.role,
          revenue: j.revenue?.length ? j.revenue : FALLBACK_QUESTIONS.revenue,
          website: j.website ?? null,
          bottleneck: j.bottleneck ?? null,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [stepQuestions]);

  // The answers given: once Cal's form is up and has its full height, show
  // its Confirm button (the form is taller than a phone screen). Never
  // scrolls above the line with the time on it.
  useEffect(() => {
    if (!answers || !picked || booked || bookState !== 'fallback') return;
    let last = 0;
    let stable = 0;
    let tries = 0;
    const t = window.setInterval(() => {
      tries += 1;
      const f = pickerTopRef.current?.querySelector('iframe');
      const h = f?.getBoundingClientRect().height ?? 0;
      stable = f && h > 300 && Math.abs(h - last) < 2 ? stable + 1 : 0;
      last = h;
      if (stable < 2 && tries < 40) return;
      window.clearInterval(t);
      if (!f || h <= 300) return;
      const bottom = window.scrollY + f.getBoundingClientRect().bottom - window.innerHeight + 24;
      const line = window.scrollY + (pickerTopRef.current?.getBoundingClientRect().top ?? 0) - 16;
      window.scrollTo({ top: Math.max(line, bottom), behavior: 'smooth' });
    }, 300);
    return () => window.clearInterval(t);
  }, [answers, picked, booked, bookState]);

  // A time chosen, or changed: bring the line with it to the top of the
  // screen, so the form starts right under it, not somewhere below.
  useEffect(() => {
    if (firstPick.current) {
      firstPick.current = false;
      return;
    }
    // The panel's top: on a phone the line with the time is first in it.
    pickerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [picked]);

  useEffect(() => {
    let a: ReturnType<typeof captureAttribution> | null = null;
    try {
      a = captureAttribution();
    } catch {
      a = null;
    }
    const scheduleEventId = generateEventId();
    const leadEventId = generateEventId();
    const metadata: Record<string, string> = {
      source: 'vsl',
      angle,
      schedule_event_id: scheduleEventId,
      lead_event_id: leadEventId,
    };
    const fields: Array<[string, string | null | undefined]> = [
      ['fbp', a?.fbp],
      ['fbc', a?.fbc],
      ['fbclid', a?.fbclid],
      ['utm_source', a?.utm_source],
      ['utm_medium', a?.utm_medium],
      ['utm_campaign', a?.utm_campaign],
      ['utm_content', a?.utm_content],
      ['utm_term', a?.utm_term],
      ['landing_page', a?.landing_page],
      // A partner's code (lib/partner-ref). The booking reaches the site
      // from Cal's server, which has no cookie of the visitor's.
      ['partner_ref', a?.partner_ref],
    ];
    for (const [k, v] of fields) if (v) metadata[k] = v;
    const opts = optionsRef.current;
    if (opts?.leadOnBooking === false) metadata.skip_lead = '1';
    try {
      // Cal caps keys at 40 characters and values at 500.
      for (const [k, v] of Object.entries(opts?.extraMetadata?.() ?? {})) {
        if (typeof v === 'string' && v && !(k in metadata)) metadata[k.slice(0, 40)] = v.slice(0, 500);
      }
    } catch {
      /* a page's extras are never worth losing the calendar over */
    }
    let prefill: { name?: string; email?: string; fields?: Record<string, string> } = {};
    try {
      prefill = opts?.prefill?.() ?? {};
    } catch {
      prefill = {};
    }
    // The training's watch rows in this browser, so the Cal webhook can tie
    // them to the booker (HighIntentLead, lib/meta-high-intent).
    const vslSession = vslSessionId();
    if (vslSession) metadata.vsl_session_id = vslSession;
    // The visitor's own browser, for Meta (2026-11-20). The booking reaches
    // the site through Cal's server, so this is the only way the site learns
    // it, and a website event (Schedule, Lead, and QualifiedLead later from
    // the GHL pipeline) needs it. Cal caps a value at 500 characters.
    try {
      if (navigator.userAgent) metadata.user_agent = navigator.userAgent.slice(0, 500);
    } catch {
      /* no navigator: leave it out */
    }
    setPrepared({
      metadata,
      scheduleEventId,
      leadEventId,
      timeZone: describeTimeZone(),
      name: prefill.name?.trim() ?? '',
      email: prefill.email?.trim() ?? '',
      fields: Object.fromEntries(
        Object.entries(prefill.fields ?? {}).filter(([k, v]) => typeof v === 'string' && v && /^[\w-]{1,60}$/.test(k)),
      ),
    });
  }, [angle]);

  /** The library, opened on this VSL's questions, as after any booking. */
  const libraryUrl = useCallback(
    (name: string) => {
      const params = new URLSearchParams();
      if (name.trim()) params.set('name', name.trim());
      if (roas) params.set(ROAS_BONUS_PARAM, '1');
      // So the library opens on this VSL's questions.
      if (isVslAngle(angle)) params.set(ANGLE_PARAM, angle);
      params.set(BOOKED_PARAM, '1');
      return `${AFTER_BOOKING_PATH}?${params.toString()}`;
    },
    [roas, angle],
  );

  /**
   * Book the chosen time with the answers, then straight to the library.
   * The pixel's Schedule (and Lead, unless the page sent it already) go
   * with the ids in the booking's metadata, so the Cal webhook's CAPI
   * copies dedupe against them, as with Cal's own form.
   */
  const bookDirect = useCallback(
    async (slot: PickedSlot, given: BookingAnswers) => {
      if (!prepared) return;
      setNotice(null);
      setBookState('booking');
      let timeZone = 'America/New_York';
      try {
        timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || timeZone;
      } catch {
        /* keep the default */
      }
      try {
        const res = await fetch('/api/cal/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slot: slot.iso,
            timeZone,
            name: given.name,
            email: given.email,
            phone: given.phone,
            role: given.role,
            revenue: given.revenue,
            website: given.website,
            bottleneck: given.bottleneck,
            metadata: prepared.metadata,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reason?: string };
        if (res.ok && data.ok) {
          setBooked(true);
          setBookState('done');
          trackMetaEvent(
            'Schedule',
            { content_name: VSL_BOOKING_CONTENT_NAME, content_category: 'Booking' },
            prepared.scheduleEventId,
          );
          if (leadOnBooking) {
            trackMetaEvent(
              'Lead',
              { content_name: VSL_BOOKING_CONTENT_NAME, content_category: 'Booking' },
              prepared.leadEventId,
            );
          }
          // A moment for the pixel, then the library.
          window.setTimeout(() => {
            window.location.href = libraryUrl(given.name);
          }, 700);
          return;
        }
        if (data.reason === 'taken') {
          // Someone got the time first: pick another; the answers are kept,
          // so the next time picked books straight away.
          setBookState('idle');
          setNotice('That time was just taken. Pick another and you’re booked.');
          setPicked(null);
          return;
        }
        if (data.reason === 'revenue' || data.reason === 'role') {
          setBookState('stopped');
          return;
        }
        setBookState('fallback');
      } catch {
        setBookState('fallback');
      }
    },
    [prepared, leadOnBooking, libraryUrl],
  );

  const onBooked = useCallback(
    (data: any) => {
      if (!prepared) return;
      setBooked(true);
      // Schedule is fired by InlineCalEmbed with scheduleEventId; Lead here,
      // unless the page already sent this person's Lead (leadOnBooking).
      if (leadOnBooking) {
        trackMetaEvent(
          'Lead',
          { content_name: VSL_BOOKING_CONTENT_NAME, content_category: 'Booking' },
          prepared.leadEventId,
        );
      }

      // Cal's payload shape is not contractual; take a name if it has one.
      let name = '';
      try {
        const r = data?.booking?.responses ?? data?.responses ?? {};
        const raw = r?.name;
        name =
          (typeof raw === 'string' ? raw : raw?.firstName ? `${raw.firstName} ${raw.lastName ?? ''}` : '') ||
          data?.booking?.attendees?.[0]?.name ||
          '';
      } catch {
        name = '';
      }
      // Cal is still showing its own confirmation; the same 1.8s the /call
      // pages wait, and only if Cal's "Redirect on booking" is left empty.
      // Straight to the library (Marcel, 2026-12-01).
      window.setTimeout(() => {
        window.location.href = libraryUrl(name);
      }, 1800);
    },
    [prepared, leadOnBooking, libraryUrl],
  );

  // What the page already knows, so the steps skip it.
  const initialAnswers = useMemo<BookingAnswers>(
    () => ({
      ...EMPTY_ANSWERS,
      name: prepared?.name ?? '',
      email: prepared?.email ?? '',
      revenue: prepared?.fields[CAL_FIELD.revenue] ?? '',
    }),
    [prepared],
  );
  const plannedSteps = useMemo(
    () => (stepQuestions ? stepsFor(questions, initialAnswers) : []),
    [stepQuestions, questions, initialAnswers],
  );

  /** The desktop checklist: the time, each question, then Confirm. */
  const checklist = (): Array<{ label: string; state: 'done' | 'now' | 'next' }> => {
    const steps = progress?.steps ?? plannedSteps;
    const at = progress?.index ?? 0;
    return [
      { label: 'Pick a time', state: picked ? 'done' : 'now' },
      ...steps.map((st, n) => ({
        label: STEP_LABEL[st],
        state: (!picked ? 'next' : answers || n < at ? 'done' : n === at ? 'now' : 'next') as 'done' | 'now' | 'next',
      })),
      { label: stepQuestions ? 'Booked' : 'Confirm', state: booked ? 'done' : picked && (answers || !stepQuestions) ? 'now' : 'next' },
    ];
  };

  return (
    // Tighter on a phone (Marcel, 2026-11-20): the heading fits one line, so
    // the calendar starts sooner. No top margin since the price above it
    // came off (2026-12-01): the section's own padding is the gap.
    // JUST "PICK A TIME" (Marcel, 2026-12-11, after a funnel review: the
    // cuts). Between the Book button and this calendar the call was
    // described four times: the value stack, the note under it, a blurb
    // here ("We pinpoint what's holding your firm's growth back ... If not,
    // you still leave with the answer") and "60-minute analysis, on video"
    // (the stack says "60 minutes, one-on-one, on video"). The heading was
    // "Book your {VSL_CALL_NAME}" under a "Pick a time" kicker, repeating the
    // button that brought them here. The value stack and the note under the
    // button say what the call is; this says what to do and in which time zone.
    <div className="mx-auto max-w-4xl">
      <h3
        className="text-balance text-center text-[1.3rem] text-white sm:text-2xl md:text-3xl"
        style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif", fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}
      >
        Pick a time
      </h3>
      {roas && (
        // Right under the heading, where the booking is decided. Spans, not
        // a <p>: globals.css colours paragraphs over any text-* class.
        // The calculator's own blues, like the button that hands it over on
        // the confirmation page (components/booking/RoasCalculatorButton).
        <div className="mx-auto mt-3 flex max-w-xl items-center gap-3 rounded-2xl border border-blue-400/30 bg-gradient-to-r from-blue-500/[0.09] to-cyan-400/[0.07] px-3.5 py-2.5 text-left sm:mt-4 sm:px-4 sm:py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 to-cyan-400/25 text-cyan-300">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-[13px] leading-snug text-white/75 sm:text-sm">
            <span className="font-bold text-white">Included when you book: our ROAS calculator.</span>{' '}
            See the cost per lead and close rate your ads need to pay off.
          </span>
        </div>
      )}
      <div className="mt-2 flex flex-col items-center justify-center gap-1.5 text-[13px] text-white/70 sm:mt-3 sm:flex-row sm:gap-5 sm:text-sm">
        <span className="inline-flex max-w-[20rem] items-start gap-1.5 text-left sm:max-w-none sm:items-center">
          <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400 sm:mt-0" aria-hidden="true" />
          {prepared?.timeZone
            ? <>Times shown in your time zone: {prepared.timeZone}</>
            : 'Times shown in your time zone'}
        </span>
      </div>

      <div ref={pickerTopRef} className="mt-4 scroll-mt-6 sm:mt-6">
        {!prepared ? (
          <div className="min-h-[520px] rounded-2xl" style={{ backgroundColor: 'rgba(255,255,255,0.02)' }} />
        ) : !fullCalendar ? (
          // THE WRAPPER (quickPicker, and stepQuestions with it). On a phone,
          // one column: the line with the time, then the picker, a question,
          // or Cal's form. On a desktop (lg), one panel: a checklist with the
          // time beside whichever of those is up (Marcel, 2026-12-12: "make
          // it easier to use on desktop").
          <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:overflow-hidden lg:rounded-3xl lg:border lg:border-white/10 lg:bg-white/[0.03]">
            <aside className="hidden border-r border-white/10 bg-white/[0.02] p-6 text-left lg:block" aria-label="Your booking">
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">Your {VSL_CALL_NAME}</span>
              <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                <span className="flex items-center gap-2 text-[14px] font-bold text-white">
                  <CalendarCheck className="h-4 w-4 shrink-0 text-blue-300" aria-hidden="true" />
                  {picked ? picked.label : 'Pick a day and time'}
                </span>
                {picked && !booked && bookState !== 'booking' && (
                  <button
                    type="button"
                    onClick={() => setPicked(null)}
                    className="mt-1 cursor-pointer text-[13px] font-semibold text-white/65 underline decoration-white/25 underline-offset-2 hover:text-white"
                  >
                    Change the time
                  </button>
                )}
              </div>
              <ol className="mt-5 space-y-3">
                {checklist().map((c, n) => (
                  <li key={c.label} className="flex items-center gap-3 text-[14px]">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                        c.state === 'done'
                          ? 'bg-green-500/20 text-green-400'
                          : c.state === 'now'
                            ? 'bg-blue-600 text-white'
                            : 'border border-white/15 text-white/55'
                      }`}
                    >
                      {c.state === 'done' ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : n + 1}
                    </span>
                    <span className={c.state === 'next' ? 'text-white/55' : 'font-semibold text-white'}>
                      {c.label}
                      <span className="sr-only">{c.state === 'done' ? ' (done)' : c.state === 'now' ? ' (current)' : ''}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </aside>

            <div className="min-w-0 lg:p-8">
              {picked && !booked && bookState !== 'booking' && (
                <div
                  ref={pickedRef}
                  className="mx-auto mb-3 flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-blue-400/30 bg-blue-500/[0.08] px-4 py-3 text-left lg:hidden"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CalendarCheck className="h-5 w-5 shrink-0 text-blue-300" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-bold text-white">{picked.label}</span>
                      <span className="block text-[12px] text-white/60">
                        {stepQuestions && !answers
                          ? 'A few quick questions, then you’re booked.'
                          : stepQuestions && bookState === 'fallback'
                            ? 'One more tap: Confirm below.'
                            : stepQuestions
                              ? 'Booking your call…'
                              : 'Your details, then confirm.'}
                      </span>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPicked(null)}
                    className="min-h-[44px] shrink-0 cursor-pointer rounded-full px-3 text-sm font-semibold text-white/75 underline decoration-white/30 underline-offset-2 hover:text-white"
                  >
                    Change
                  </button>
                </div>
              )}
              {!picked ? (
                <>
                  {notice && (
                    <div role="alert" className="mx-auto mb-3 max-w-2xl rounded-xl border border-amber-400/30 bg-amber-400/[0.08] px-4 py-3 text-left text-[14px] font-semibold text-amber-100 lg:max-w-none">
                      {notice}
                    </div>
                  )}
                  <QuickSlotPicker
                    onPick={(slot) => {
                      setMounts((n) => n + 1);
                      setPicked(slot);
                      // Answers already given (their first time was taken):
                      // book this one straight away.
                      if (stepQuestions && answers) void bookDirect(slot, answers);
                    }}
                    onFallback={() => setFullCalendar(true)}
                  />
                </>
              ) : stepQuestions && !answers ? (
                <BookingSteps
                  questions={questions}
                  initial={initialAnswers}
                  onProgress={onProgress}
                  onDone={(given) => {
                    setMounts((n) => n + 1);
                    setAnswers(given);
                    void bookDirect(picked, given);
                  }}
                />
              ) : stepQuestions && (bookState === 'booking' || bookState === 'done' || bookState === 'idle') ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-10 text-center lg:max-w-none lg:border-0 lg:bg-transparent lg:py-16"
                >
                  {bookState === 'done' ? (
                    <>
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/15">
                        <Check className="h-6 w-6 text-green-400" aria-hidden="true" />
                      </span>
                      <span className="text-xl font-black text-white" style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}>
                        You&rsquo;re booked.
                      </span>
                      <span className="text-[14px] text-white/70">{picked.label}. Taking you to the next step…</span>
                    </>
                  ) : (
                    <>
                      <Loader2 className="h-8 w-8 animate-spin text-blue-400" aria-hidden="true" />
                      <span className="text-[16px] font-bold text-white">Booking your call for {picked.label}…</span>
                    </>
                  )}
                </div>
              ) : stepQuestions && bookState === 'stopped' ? (
                <div role="status" className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-8 text-left lg:max-w-none lg:border-0 lg:bg-transparent lg:p-0">
                  <span className="block text-xl font-black text-white" style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}>
                    Thanks for being straight with us.
                  </span>
                  <span className="mt-3 block text-[15px] leading-relaxed text-white/75">
                    This call isn&rsquo;t the right fit for your firm right now, so we can&rsquo;t book it. This page will still be here.
                  </span>
                </div>
              ) : (
                <>
                  {answers && !booked && (
                    <span className="mb-4 hidden text-[15px] font-semibold text-white lg:block">
                      One more step: check your answers and click Confirm.
                    </span>
                  )}
                  <InlineCalEmbed
                    key={`${picked.iso}-${mounts}`}
                    calLink={VSL_CAL_LINK}
                    namespace={`vsl-booking-${mounts}`}
                    metadata={prepared.metadata}
                    {...((answers?.name || prepared.name) ? { name: answers?.name || prepared.name } : {})}
                    {...((answers?.email || prepared.email) ? { email: answers?.email || prepared.email } : {})}
                    {...(answers?.phone ? { phone: answers.phone } : {})}
                    // Cal opens straight on its form for this time, with every
                    // answer from the steps in place.
                    config={{
                      ...prepared.fields,
                      ...(answers && answersComplete(questions, answers)
                        ? {
                            [CAL_FIELD.role]: answers.role,
                            [CAL_FIELD.revenue]: answers.revenue,
                            [CAL_FIELD.website]: answers.website,
                            ...(answers.bottleneck ? { [CAL_FIELD.bottleneck]: answers.bottleneck } : {}),
                          }
                        : {}),
                      slot: picked.iso,
                      date: picked.date,
                      month: picked.date.slice(0, 7),
                    }}
                    scheduleEventId={prepared.scheduleEventId}
                    scheduleContentName={VSL_BOOKING_CONTENT_NAME}
                    brandColor="#2563eb"
                    bookedTitle="You're booked."
                    onBooked={onBooked}
                  />
                </>
              )}
            </div>
          </div>
        ) : (
          <InlineCalEmbed
            calLink={VSL_CAL_LINK}
            // Its own namespace: the global QualificationProvider handler
            // listens on the default one and redirects to /thank-you.
            namespace="vsl-booking"
            metadata={prepared.metadata}
            {...(prepared.name ? { name: prepared.name } : {})}
            {...(prepared.email ? { email: prepared.email } : {})}
            {...(Object.keys(prepared.fields).length ? { config: prepared.fields } : {})}
            scheduleEventId={prepared.scheduleEventId}
            scheduleContentName={VSL_BOOKING_CONTENT_NAME}
            brandColor="#2563eb"
            bookedTitle="You're booked."
            onBooked={onBooked}
          />
        )}
      </div>
    </div>
  );
}
