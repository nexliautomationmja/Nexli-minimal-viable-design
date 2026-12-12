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

import { useCallback, useEffect, useRef, useState } from 'react';
import { Calculator, CalendarCheck, Globe2 } from 'lucide-react';
import InlineCalEmbed from '@/components/InlineCalEmbed';
import QuickSlotPicker, { type PickedSlot } from '@/components/funnel/QuickSlotPicker';
import { captureAttribution } from '@/lib/attribution';
import { generateEventId, trackMetaEvent } from '@/lib/meta-events';
import { vslSessionId } from '@/lib/meta-high-intent';
import {
  AFTER_BOOKING_PATH,
  BOOKED_PARAM,
  VSL_BOOKING_CONTENT_NAME,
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

  // A time chosen, or changed: bring the line with it to the top of the
  // screen, so the form starts right under it, not somewhere below.
  useEffect(() => {
    if (firstPick.current) {
      firstPick.current = false;
      return;
    }
    const el = picked ? pickedRef.current : pickerTopRef.current;
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      const params = new URLSearchParams();
      if (name.trim()) params.set('name', name.trim());
      if (roas) params.set(ROAS_BONUS_PARAM, '1');
      // So the library opens on this VSL's questions.
      if (isVslAngle(angle)) params.set(ANGLE_PARAM, angle);
      params.set(BOOKED_PARAM, '1');
      // Cal is still showing its own confirmation; the same 1.8s the /call
      // pages wait, and only if Cal's "Redirect on booking" is left empty.
      // Straight to the library (Marcel, 2026-12-01).
      window.setTimeout(() => {
        window.location.href = `${AFTER_BOOKING_PATH}?${params.toString()}`;
      }, 1800);
    },
    [prepared, roas, angle, leadOnBooking],
  );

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
        ) : picked ? (
          <>
            {!booked && (
              <div
                ref={pickedRef}
                className="mx-auto mb-3 flex max-w-xl scroll-mt-4 items-center justify-between gap-3 rounded-2xl border border-blue-400/30 bg-blue-500/[0.08] px-4 py-3 text-left"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <CalendarCheck className="h-5 w-5 shrink-0 text-blue-300" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-[15px] font-bold text-white">{picked.label}</span>
                    <span className="block text-[12px] text-white/60">Your details, then confirm.</span>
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
            <InlineCalEmbed
              key={picked.iso}
              calLink={VSL_CAL_LINK}
              namespace={`vsl-booking-${mounts}`}
              metadata={prepared.metadata}
              {...(prepared.name ? { name: prepared.name } : {})}
              {...(prepared.email ? { email: prepared.email } : {})}
              // Cal opens straight on its form for this time.
              config={{ ...prepared.fields, slot: picked.iso, date: picked.date, month: picked.date.slice(0, 7) }}
              scheduleEventId={prepared.scheduleEventId}
              scheduleContentName={VSL_BOOKING_CONTENT_NAME}
              brandColor="#2563eb"
              bookedTitle="You're booked."
              onBooked={onBooked}
            />
          </>
        ) : !fullCalendar ? (
          <QuickSlotPicker
            onPick={(slot) => {
              setMounts((n) => n + 1);
              setPicked(slot);
            }}
            onFallback={() => setFullCalendar(true)}
          />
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
