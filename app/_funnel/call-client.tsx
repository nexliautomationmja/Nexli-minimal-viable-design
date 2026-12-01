'use client';

// ---------------------------------------------------------------------------
// The calendar, and nothing else.
//
// This route used to render DemoCallClient — a second full VSL, ~5,800px of
// desktop scroll before the booking button, with no calendar on the page at
// all. Almost all of it repeated the VSL the visitor had just watched
// (it rendered the same guarantee block, since removed), and it opened with the
// older Jasmine $8,000-era video, so a firm heard $15,000 in the VSL and then
// $8,000 thirty seconds later.
//
// A qualified firm has already had the pitch. What is left is picking a time,
// so the calendar is the page. DemoCallClient is untouched and still serves
// /demo/call.
//
// InlineCalEmbed owns the booked state, the Meta Schedule event and the POST
// to bookedEndpoint; this component only supplies the identity and decides
// where to go afterwards.
// ---------------------------------------------------------------------------

import { useCallback } from 'react';
import InlineCalEmbed from '@/components/InlineCalEmbed';
import { AFTER_BOOKING_PATH, BOOKED_PARAM, DEMO_CAL_LINK } from '@/lib/demo-config';
import { ANGLE_PARAM, isVslAngle } from '@/lib/advisory-config';

export interface AdvisoryCallClientProps {
  fullName: string;
  email: string;
  /** E.164, or '' when the stored number could not be normalised. */
  phone: string;
  /** Signed lead cookie — authenticates the booking callback. */
  leadToken: string;
  /** Call-prep block prefilled into Cal's notes field. */
  notes: string;
  /** This page's VSL angle — the booking tags the contact with it. */
  angle: string;
}

export default function AdvisoryCallClient({
  fullName,
  email,
  phone,
  leadToken,
  notes,
  angle,
}: AdvisoryCallClientProps) {
  const onBooked = useCallback(() => {
    // Cal is still showing its own confirmation at this point, so the same
    // 1800ms the popup flow used — redirecting instantly reads as a glitch,
    // and it gives the keepalive POST headroom to land.
    //
    // THIS ONLY RUNS IF CAL'S OWN "Redirect on booking" FIELD IS EMPTY.
    // When that event-type setting has a URL in it, Cal navigates the parent
    // window the instant the booking lands — at 0ms, against the 1800ms
    // below — and the visitor goes wherever Cal says instead of here. It was
    // once pointed at the BOBA downsell, so a firm that had just qualified
    // and booked was shown the $97 consolation offer. Leave that field blank
    // on the event type; this component owns the destination.
    // Straight to the library (Marcel, 2026-12-01). No email in the link:
    // the library never reads it, and a URL is no place for one.
    const qs = new URLSearchParams();
    if (fullName) qs.set('name', fullName);
    // So the library opens on this VSL's questions.
    if (isVslAngle(angle)) qs.set(ANGLE_PARAM, angle);
    qs.set(BOOKED_PARAM, '1');

    window.setTimeout(() => {
      window.location.href = `${AFTER_BOOKING_PATH}?${qs.toString()}`;
    }, 1800);
  }, [fullName, angle]);

  return (
    <section className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-20">
      <InlineCalEmbed
        calLink={DEMO_CAL_LINK}
        // Its own namespace, which is what keeps this off the global
        // QualificationProvider modal handler running on `nexli-demo`.
        namespace="advisory-growth-call"
        bookedEndpoint="/api/advisory-pricing/booked"
        name={fullName}
        email={email}
        phone={phone}
        leadToken={leadToken}
        notes={notes}
        angle={angle}
        scheduleContentName="Advisory Engine Growth Call"
        // The funnel blue. The embed defaults to #3b82f6, a shade off every
        // other CTA in this funnel.
        brandColor="#2563eb"
        bookedTitle="You're booked."
        onBooked={onBooked}
      />
    </section>
  );
}
