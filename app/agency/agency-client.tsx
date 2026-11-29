'use client';

// ---------------------------------------------------------------------------
// The AGENCY cut — the funnel's landing page, and the original of the four.
//
// Props mirror app/vslfunnel-betterclients — same eyebrow, exit-intent and
// the /revenuecalc hero button both off — with two deliberate divergences:
// the VIDEO and the headline figure.
//
// The public page runs the original cut, whose audio says $8,000. This page
// runs the re-record whose audio says $15,000, which is AGENCY_ENGAGEMENT_AVG
// and the number the rest of the funnel is built on: the opt-in headline,
// the nurture emails' $800/$15,000 grid and the call page all use it. The subheadline below reads the same constant, so the
// video, the page copy and the funnel's maths cannot drift apart.
//
// THE HEADLINE SPEAKS TO FIRMS ALREADY SPENDING ON ADS since 2026-11-29
// (see the headline prop). Before that it argued the agency objection.
//
// THIS PAGE ARGUES THE AGENCY OBJECTION, not the volume one. It carried the
// Better Clients headline for a while, which was a placeholder and a
// duplicate: /better-clients now owns "$800 client versus $15,000 client",
// and this page owns "the agency did what it promised and it still did not
// work". Keep the two arguments apart — four pages pointing one qualifier is
// only worth running if each attacks a different belief.
//
// THE VARIANT IS "Agency-Angle" NOW, not "BetterClients". It kept the old
// name from when this page ran the Better Clients copy, so the one page
// taking ad traffic was reporting a ViewContent content_name that named a
// different argument than the one on screen — and a sibling page was
// reporting the near-identical "BetterClients-Angle". Meta history before
// 4 November 2026 sits under the old name.
//
// Keeping this and the public page as separate call sites is what makes the
// split possible — do not collapse them back into a shared component.
// ---------------------------------------------------------------------------

import VslFunnel from '@/components/VslFunnel';
import { AGENCY_ENGAGEMENT_LOW, usd } from '@/lib/agency-offer';
import {
  ADVISORY_VSL_VIDEO_PLAYBACK_ID,
  ADVISORY_VSL_VIDEO_TITLE,
} from '@/lib/advisory-config';

export default function AgencyVslClient({ angle }: { angle: string }) {
  return (
    <VslFunnel
      variant="Agency-Angle"
      muxPlaybackId={ADVISORY_VSL_VIDEO_PLAYBACK_ID}
      videoTitle={ADVISORY_VSL_VIDEO_TITLE}
      showHiddenDrain={false}
      showExitIntent={false}
      // Only this page. The public /vslfunnel* pages are unchanged.
      metaChip
      // No eyebrow pill. The deadline banner and the Meta chip already sit
      // above the headline; a third pill under them was three rows of
      // chrome before anyone read a word of the offer.
      showEyebrow={false}
      // Objections are answered on the booking-confirmed page now, where
      // they land after the call is booked rather than competing with the CTA.
      showFaq={false}
      // December 31. The real deadline behind this whole offer: planning sold
      // in February is planning against a year that is already written.
      deadlineUrgency
      angle={angle}
      // DIRECT TO FIRMS ALREADY RUNNING ADS (Marcel, 2026-11-29). It was
      // "Your Last Agency Guaranteed You Leads. The Leads Couldn't Afford
      // You."; now it names the reader by what they are doing today, a
      // monthly ad spend, and asks the question that spend has not answered.
      // The ROAS calculator that comes with a booking from this page is for
      // the same people (vslIncludesRoasCalculator).
      //
      // Warm gradient on the bad news, matching the page's existing
      // treatment. Green is the good outcome across these four pages and
      // the coloured half here is the thing that went wrong.
      //
      // The figure is AGENCY_ENGAGEMENT_LOW, never a literal: it is the
      // same number the video says out loud. The $10K is the reader's spend
      // as Marcel wrote it, not a Nexli figure.
      headline={
        <>
          You&rsquo;re Spending $10K a Month on Ads.{' '}
          <span className="bg-gradient-to-r from-red-400 to-orange-500 bg-clip-text text-transparent">
            Why Is Nobody Booking a {usd(AGENCY_ENGAGEMENT_LOW)} Engagement?
          </span>
        </>
      }
      // Names what the ads are actually bought for. "Measured on" rather
      // than "cared about": the complaint is a broken incentive, not bad
      // faith. It said "They were paid for volume" under the old headline,
      // where "they" was the last agency; this headline names no agency,
      // so the sentence names the campaigns instead, whoever runs them.
      subheadline={
        <>
          Your campaigns are optimized for clicks and leads, so that is what
          you get. Nobody is measuring whether those people can afford a{' '}
          {usd(AGENCY_ENGAGEMENT_LOW)} engagement — and that is the only
          number that decides whether ads work for a firm like yours.
        </>
      }
    />
  );
}
