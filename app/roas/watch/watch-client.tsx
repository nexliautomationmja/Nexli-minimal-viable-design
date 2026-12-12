'use client';

// ---------------------------------------------------------------------------
// /roas/watch, the agency video for firms already spending on Meta. The
// same VslFunnel as /better-clients, with its own video, words and booking
// options; nothing set here reaches that page. See lib/roas-funnel.
// ---------------------------------------------------------------------------
import { Mail } from 'lucide-react';
import VslFunnel, { MONEY_GREEN, MONEY_RED } from '@/components/VslFunnel';
import InvestmentGate from '@/components/funnel/InvestmentGate';
import { AGENCY_ENGAGEMENT_LOW, usd } from '@/lib/agency-offer';
import { VSL_ANGLE_AGENCY } from '@/lib/advisory-config';
import {
  ROAS_FUNNEL_VSL_PLAYBACK_ID,
  ROAS_FUNNEL_VSL_POSTER_TIME,
  ROAS_FUNNEL_VSL_SECONDS,
  ROAS_FUNNEL_VSL_TITLE,
  CAL_REVENUE_FIELD,
  calRevenueAnswer,
  readHandoff,
  spendLabel,
} from '@/lib/roas-funnel';

const BOOKING_OPTIONS = {
  // They have just used the calculator: no "included when you book" line.
  roasBonus: false,
  // Their one Lead went when the calculator qualified them; the booking
  // sends Schedule only.
  leadOnBooking: false,
  // On the booking, for the GHL note (app/api/cal/booking).
  extraMetadata: () => {
    const h = readHandoff();
    const out: Record<string, string> = { funnel: 'roas' };
    if (h) {
      out.ad_spend = spendLabel(h.spendBand, h.spendExact);
      if (h.investment) out.investment = h.investment;
    }
    return out;
  },
  // Cal's form opens with what they told /roas: name, email and revenue.
  prefill: () => {
    const h = readHandoff();
    return h ? { name: h.firstName, email: h.email, fields: { [CAL_REVENUE_FIELD]: calRevenueAnswer(h.revenue) } } : {};
  },
  // Days and times on one phone screen, then Cal's form on that time
  // (Marcel, 2026-12-12: "It's more on the mobile").
  quickPicker: true,
  // Then the questions Cal still needs (role, website and phone, the
  // bottleneck) a screen at a time; name, email and revenue are known.
  stepQuestions: true,
};

export default function RoasWatchClient({ sent = false }: { sent?: boolean }) {
  return (
    <VslFunnel
      // Just in from /roas: the calculator is on its way by email (Marcel,
      // 2026-12-12: "your Roas calculator is sending via email give it a
      // couple minutes"). GHL sends it on the tag 'roas calculator email'.
      urgencyBanner={
        sent ? (
          <>
            <span className="font-bold text-white">Your ROAS calculator is on its way to your email.</span> Give it a
            couple of minutes. In the meantime, watch this.
          </>
        ) : undefined
      }
      bannerTone="blue"
      bannerCountdown={false}
      bannerIcon={Mail}
      // ViewContent's content_name ("VSL Funnel Landing Page (Variant
      // RoasFunnel-Agency)"), so this page is its own line in Events Manager.
      variant="RoasFunnel-Agency"
      // The agency angle: GHL tags the booking agencyVSL, and the library
      // opens on the agency questions.
      angle={VSL_ANGLE_AGENCY}
      muxPlaybackId={ROAS_FUNNEL_VSL_PLAYBACK_ID}
      videoTitle={ROAS_FUNNEL_VSL_TITLE}
      posterTime={ROAS_FUNNEL_VSL_POSTER_TIME}
      showHiddenDrain={false}
      showExitIntent={false}
      showEyebrow={false}
      showFaq={false}
      // Like /better-clients: forward only, and no clock, so the length is
      // never on the page.
      lockSeek
      videoSeconds={ROAS_FUNNEL_VSL_SECONDS}
      greenCta
      // The video's own words at the end: "Click See if your firm
      // qualifies below, answer questions about your firm."
      ctaLabel="See If Your Firm Qualifies"
      bookingGate={InvestmentGate}
      bookingOptions={BOOKING_OPTIONS}
      audienceLead="For CPA firm owners doing"
      audienceUnderCta
      kicker={
        <>
          CPA firms already on Meta:<br className="sm:hidden" /> the leads come in, the planning clients don&rsquo;t
        </>
      }
      compactHeadline
      // The video's own line at 4:32.
      headline={
        <>
          Your Ads Already Work. They&rsquo;re Attracting the <span style={{ color: MONEY_RED }}>Wrong&nbsp;Owner</span>
        </>
      }
      subheadline={
        <>
          How we&rsquo;d turn the same Meta spend into calls with owners who pay{' '}
          <span style={{ color: MONEY_GREEN, fontWeight: 700 }}>{usd(AGENCY_ENGAGEMENT_LOW)}+</span> for a tax&nbsp;plan.
        </>
      }
      ctaNote={
        <>
          <strong className="font-semibold" style={{ color: 'rgba(255,255,255,0.82)' }}>
            The call is an analysis first.
          </strong>{' '}
          If we&rsquo;re a fit, we&rsquo;ll show you how we&rsquo;d run yours. No high-pressure pitch.
        </>
      }
    />
  );
}
