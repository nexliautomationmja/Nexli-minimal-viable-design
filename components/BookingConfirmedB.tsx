'use client';

// ---------------------------------------------------------------------------
// Booking confirmed, variant B — the whole engagement, before the call.
//
// A asks them questions (Daniela's intel form) and keeps the product mostly
// described rather than shown. B does the opposite: same hero and welcome
// video, then the actual thing — the website, the portal, the engagement
// letter getting signed, the organizer collecting documents — followed by
// the price and what happens after they sign.
//
// The bet is that a firm owner who can see all of it, including the number,
// arrives at the call deciding WHEN rather than WHETHER. Nothing here is
// held back for the call.
//
// Marcel points traffic at this URL by hand; nothing in the app assigns
// anyone to it. A is untouched and still the default destination.
// ---------------------------------------------------------------------------

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import MuxPlayer from '@mux/mux-player-react';
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  Mail,
  PlaySquare,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import FunnelLogo from './FunnelLogo';
import BrowserFrame from './demo/BrowserFrame';
import PortalDemo from './demo/PortalDemo';
import AdCreativeLab from './booking/AdCreativeLab';
import SystemFlow from './booking/SystemFlow';
import PricingBlock from './booking/PricingBlock';
import AvatarSection from './booking/AvatarSection';
import DanielaFaq from './booking/DanielaFaq';
import { BOOKING_B_FAQ } from '@/lib/booking-faq';
import { useTheme } from './ThemeProvider';
import { trackMetaEvent } from '@/lib/meta-events';
import { ANGLE_PARAM, ROAS_BONUS_PARAM, isVslAngle } from '@/lib/advisory-config';
import RoasCalculatorButton from './booking/RoasCalculatorButton';
import {
  AGENCY_ENGAGEMENT_HIGH,
  AGENCY_ENGAGEMENT_LOW,
  AGENCY_INCLUDED,
  AGENCY_LAUNCH_DAYS,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RETAINER_TERM_MONTHS,
  usd,
  AGENCY_RENEWAL_NOTICE_DAYS,
} from '@/lib/agency-offer';
import {
  BOOKING_WELCOME_VIDEO_ID,
  BOOKING_WELCOME_VIDEO_POSTER_TIME,
  BOOKING_WELCOME_VIDEO_TITLE,
  DEMO_FIRM_ACCENT,
  DEMO_FIRM_ACCENT_2,
  DEMO_FIRM_NAME,
  DEMO_FIRM_OWNER,
  DEMO_FIRM_SITE_PATH,
  demoFirmLogo,
} from '@/lib/demo-config';

/**
 * What happens after they sign. Every number is read from agency-offer.ts
 * rather than typed, and none of it is a guarantee — Nexli does not offer
 * them. These are the timelines the system is built to.
 */
const TIMELINE = [
  {
    Icon: FileSignature,
    when: 'Day 0',
    title: 'You sign. That is the whole commitment.',
    // THE RETAINER (lib/agency-offer.ts, 2026-11-19): no setup fee, and the
    // first month is billed at signing. This page does not show the prepay
    // (the VSLs and this page leave it to the call).
    body: `You sign the agreement and pay the first month, ${usd(AGENCY_RETAINER_MONTHLY)}. There is no setup fee for the build.`,
  },
  {
    Icon: Sparkles,
    when: 'Days 1–3',
    title: 'We collect assets and access',
    body: 'Logo, bios, services, your ad account and domain. This is the only part that needs you, and the launch clock pauses on anything we are waiting for.',
  },
  {
    Icon: Rocket,
    when: `By day ${AGENCY_LAUNCH_DAYS}`,
    title: 'Everything is live',
    body: `Website, client portal, funnel, automations, texting registration, your ad account and invoicing, all of it yours. The build takes about ${AGENCY_LAUNCH_DAYS} days, and the variable is how fast your assets come back, not us.`,
  },
  {
    Icon: CalendarCheck,
    when: `From day ${AGENCY_LAUNCH_DAYS}`,
    title: 'Campaigns run, your calendar fills',
    // No lead count: that offer is retired (see lib/agency-offer.ts). What
    // the page says is what each client is worth.
    body: `The ads go live and screened tax-planning prospects start booking onto your calendar, for engagements often priced from ${usd(AGENCY_ENGAGEMENT_LOW)} to ${usd(AGENCY_ENGAGEMENT_HIGH)} depending on your offer, the client's fit and the scope. We report every week, so you see the pace rather than waiting to find out.`,
  },
  {
    Icon: ShieldCheck,
    when: 'Ongoing',
    // The retainer's term (2026-11-19): six months from signing, renewing
    // for six months; since 2026-12-09 (the new letter) no early
    // cancellation, and 30 days' notice to stop a renewal.
    title: `${AGENCY_RETAINER_TERM_MONTHS} months at a time`,
    body: `The initial term is ${AGENCY_RETAINER_TERM_MONTHS} months from signing — long enough for the campaigns to have actually run — with no early cancellation. It renews for another ${AGENCY_RETAINER_TERM_MONTHS} months unless you give written notice at least ${AGENCY_RENEWAL_NOTICE_DAYS} days before it ends.`,
  },
];


/** What the firm actually receives: one list, shared with /educational-library. */
const INCLUDED = AGENCY_INCLUDED;

export default function BookingConfirmedB() {
  const { theme } = useTheme();
  const searchParams = useSearchParams();
  const firstName = (searchParams.get('name') || '').trim().split(' ')[0];
  // Booked from the Agency VSL, whose booking includes the ROAS calculator
  // (Marcel, 2026-11-29). The calendar's redirect and the GHL emails'
  // resume link add ?roas=1; see vslIncludesRoasCalculator.
  const showRoas = searchParams.get(ROAS_BONUS_PARAM) === '1';
  // The VSL they booked from, passed on so the library opens on its questions.
  const angle = searchParams.get(ANGLE_PARAM);
  const libraryQuery = new URLSearchParams();
  if (firstName) libraryQuery.set('name', firstName);
  if (isVslAngle(angle)) libraryQuery.set(ANGLE_PARAM, angle);
  const libraryQs = libraryQuery.toString();
  const libraryHref = `/educational-library${libraryQs ? `?${libraryQs}` : ''}`;
  const [frameReady, setFrameReady] = useState(false);

  // Neither confirmation page fired anything before this. The Schedule event
  // happens upstream on the call page, before the redirect, so without this
  // there is no signal at all from the page people actually land on.
  useEffect(() => {
    trackMetaEvent('ViewContent', {
      content_name: 'Booking Confirmed (Variant B)',
      content_category: 'Booking',
    });
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-main)' }}>
      <FunnelLogo />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 md:pt-28 pb-20 space-y-16 md:space-y-24">
        {/* ── 1. Confirmed ──────────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          {/*
            Same treatment as the "Campaigns built and run on Meta" chip on
            the VSL: a light travelling around the rim, and the scalloped
            verified badge rather than a plain tick.

            The rim lives in its own clipping layer and the interior is
            opaque — the green is layered OVER --bg-main rather than being a
            translucent fill, or the shimmer rotates straight through the
            middle of the pill instead of around its edge.

            6s, slower than the VSL's 5s and the eyebrow's 4s. This one sits
            alone at the top of a page somebody is about to read, not in a
            hero competing for attention.
          */}
          <span className="relative inline-flex rounded-full p-[1px]">
            <span
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
              aria-hidden="true"
            >
              <span
                className="absolute inset-[-100%] animate-[shimmer_6s_linear_infinite]"
                // Theme-aware, because a two-tone rim always loses one of
                // its stops against one of the backgrounds. The VSL's chip
                // can hard-code a bright/near-black pair — that page is
                // always dark. Here a near-black stop vanishes on white and
                // a pale one vanishes on near-black, and either way the rim
                // renders as a broken dashed line instead of a moving light.
                // So: a bright stop and a dim one picked per theme.
                style={{
                  background:
                    theme === 'dark'
                      ? 'conic-gradient(from 0deg at 50% 50%, #4ade80, #166534, #4ade80, #166534, #4ade80)'
                      : 'conic-gradient(from 0deg at 50% 50%, #22c55e, #14532d, #22c55e, #14532d, #22c55e)',
                }}
              />
            </span>

            <span
              className="relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-1.5"
              style={{
                background:
                  'linear-gradient(rgba(34,197,94,0.12), rgba(34,197,94,0.12)), var(--bg-main)',
              }}
            >
              {/* Solid-filled scalloped badge — the shape platforms use for
                  verified accounts. The tick is knocked out in the page's own
                  dark so it reads in both themes. */}
              <BadgeCheck
                size={15}
                className="shrink-0"
                fill="#22c55e"
                stroke="#052e16"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              {/* green-400 on the pale interior was thin in light mode.
                  The pill reads the same either way now. */}
              <span
                className={`text-xs sm:text-sm font-black uppercase tracking-wide ${
                  theme === 'dark' ? 'text-green-400' : 'text-green-700'
                }`}
              >
                Booking confirmed
              </span>
            </span>
          </span>

          <h1 className="mt-6 text-3xl sm:text-4xl md:text-5xl font-black leading-[1.1] tracking-tight text-[var(--text-main)]">
            {firstName ? `${firstName}, your call is booked.` : 'Your call is booked.'}
            <br className="hidden sm:block" />{' '}
            <span className="text-green-500">Here is everything, before we speak.</span>
          </h1>

          <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed text-[var(--text-muted)]">
            No pitch on the call. Below is the system you would be buying, what it costs
            and what the first ninety days look like. Read it, and come to the call with
            the only question left: when do we start.
          </p>

          {/* The one thing we need them to do before the call. */}
          <div
            className="mt-8 mx-auto max-w-xl rounded-2xl border p-4 sm:p-5 text-left"
            style={{
              borderColor: 'rgba(34,197,94,0.25)',
              backgroundColor: 'rgba(34,197,94,0.06)',
            }}
          >
            <p className="text-xs font-black uppercase tracking-[0.2em] text-green-500">
              One thing first
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Accept the calendar invite, or reply <strong className="text-[var(--text-main)]">CONFIRM</strong>{' '}
              to the text we just sent. That is all we need to hold the time.
            </p>
          </div>

          {/* What the Agency VSL promised with the booking, in the
              calculator's own blues so it reads as the calculator. */}
          {showRoas && (
            <div
              className="mt-4 mx-auto max-w-xl rounded-2xl border p-4 sm:p-5 text-left"
              style={{
                borderColor: 'rgba(59,130,246,0.3)',
                background:
                  'linear-gradient(140deg, rgba(59,130,246,0.08) 0%, rgba(6,182,212,0.06) 100%)',
              }}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: 'linear-gradient(140deg, rgba(59,130,246,0.2), rgba(6,182,212,0.2))' }}
                >
                  <Calculator
                    size={20}
                    className={theme === 'dark' ? 'text-cyan-300' : 'text-blue-600'}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  {/* A span: globals.css colours every <p> over its text-* class. */}
                  <span
                    className={`block text-xs font-black uppercase tracking-[0.2em] ${
                      theme === 'dark' ? 'text-cyan-400' : 'text-blue-600'
                    }`}
                  >
                    Included with your booking
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    <strong className="text-[var(--text-main)]">Your ROAS calculator.</strong> Enter your
                    ad budget and engagement fee, and see the cost per lead, show rate and close rate your
                    ads need to pay off. Bring your numbers to the call.
                  </p>
                  <RoasCalculatorButton className="mt-4" />
                </div>
              </div>
            </div>
          )}

          {/* The library (Marcel, 2026-11-30): everything below as a feed they
              can binge between now and the call, with a checklist of the
              essentials. Carries the name so it greets them the same way. */}
          <div
            className="mt-4 mx-auto max-w-xl rounded-2xl border p-4 sm:p-5 text-left"
            style={{
              borderColor: 'rgba(34,211,238,0.28)',
              background: 'linear-gradient(140deg, rgba(37,99,235,0.08) 0%, rgba(34,211,238,0.06) 100%)',
            }}
          >
            <div className="flex items-start gap-3 sm:gap-4">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ background: 'linear-gradient(140deg, rgba(37,99,235,0.22), rgba(34,211,238,0.2))' }}
              >
                <PlaySquare size={20} className={theme === 'dark' ? 'text-cyan-300' : 'text-blue-600'} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                {/* A span: globals.css colours every <p> over its text-* class. */}
                <span
                  className={`block text-xs font-black uppercase tracking-[0.2em] ${
                    theme === 'dark' ? 'text-cyan-400' : 'text-blue-600'
                  }`}
                >
                  Before the call
                </span>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  <strong className="text-[var(--text-main)]">Scroll the Nexli library.</strong> Daniela&apos;s videos,
                  the ads, the math and the price, as a feed you can get through in a few minutes at a time. It starts
                  with the questions firms like yours ask, and ticks them off as you go.
                </p>
                <a
                  href={libraryHref}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition-transform hover:scale-[1.02]"
                >
                  Open the library
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── 2. Welcome video ──────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl md:rounded-3xl border border-[var(--glass-border)]">
            <MuxPlayer
              playbackId={BOOKING_WELCOME_VIDEO_ID}
              // Without this Mux serves a frame from the middle of the video.
              thumbnailTime={BOOKING_WELCOME_VIDEO_POSTER_TIME}
              metadata={{ video_title: BOOKING_WELCOME_VIDEO_TITLE }}
              streamType="on-demand"
              accentColor="#22c55e"
              style={{ aspectRatio: '16/9', width: '100%' }}
            />
          </div>
        </motion.section>

        {/* ── 3. The website ────────────────────────────────────────── */}
        {/* id: the booked-nurture emails link straight here (#website),
            and to #portal and #price below (2026-11-29). */}
        <motion.section
          id="website"
          style={{ scrollMarginTop: '6rem' }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead
            step="01"
            title="The website your clients land on"
            body="A real one, running right now — not a screenshot. Scroll it, click it. Yours is built on your own domain with your brand."
          />
          <div className="mt-6">
            {/* Shorter on a phone (Marcel, 2026-12-01: "optimized for mobile
                so there are no issues"): a swipe that starts on the site
                scrolls the site, so there has to be page around it to
                scroll with, and the button under it opens it full screen. */}
            <BrowserFrame
              src={`${DEMO_FIRM_SITE_PATH}?theme=${theme}`}
              title="Example firm website"
              address="evergreentax.com"
              height={640}
              phoneHeight={520}
              onLoad={() => setFrameReady(true)}
              className={frameReady ? '' : 'opacity-80'}
            />
            <a
              href={`${DEMO_FIRM_SITE_PATH}?theme=${theme}`}
              target="_blank"
              rel="noopener"
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] text-sm font-bold text-white shadow-lg shadow-cyan-500/20 sm:hidden"
            >
              Open the website full screen
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </motion.section>

        {/* ── 4. The portal and the whole flow ──────────────────────── */}
        <motion.section
          id="portal"
          style={{ scrollMarginTop: '6rem' }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead
            step="02"
            title="The portal, and how the work actually moves"
            body="Click the tabs. Draft an engagement letter and send it — that is the real flow, not a video of it. Then look at the organizer, and at what your client sees."
          />
          <div className="mt-6">
            <PortalDemo
              firmName={DEMO_FIRM_NAME}
              accent={DEMO_FIRM_ACCENT}
              accent2={DEMO_FIRM_ACCENT_2}
              ownerName={DEMO_FIRM_OWNER}
              logoUrl={demoFirmLogo(theme)}
              theme={theme}
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
            Demo data. Sending a letter here updates this screen only — nothing leaves the building.
          </p>
        </motion.section>

        {/* ── 5. The AI avatar (Marcel, 2026-11-19) ──────────────────
            Between the portal and the ads: the face of their ads, so they
            never have to get on camera, and the brand their ads are
            positioned around. */}
        <motion.section
          // The library's system carousel links here (#avatars, 2026-12-01).
          id="avatars"
          style={{ scrollMarginTop: '6rem' }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead
            step="03"
            title="Your ads need a face. It doesn’t have to be yours."
            body="Most agencies tell you to get on camera and start posting. We give your firm an AI avatar instead: it fronts your ads, it becomes your brand, and your time stays on your business."
          />
          <div className="mt-6">
            <AvatarSection />
          </div>
        </motion.section>

        {/* ── 6. The ads ────────────────────────────────────────────
            The website and the portal are the easy things to show. This is
            what the ad spend actually buys, and it was missing. */}
        <motion.section
          // And here (#ads, 2026-12-01).
          id="ads"
          style={{ scrollMarginTop: '6rem' }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead
            step="04"
            title="The ads, and who makes them"
            body="We do not guess at one perfect ad. Several angles run at once, in photo and in video, and the spend decides which ones survive."
          />
          <div className="mt-6">
            <AdCreativeLab />
          </div>
          <p className="mx-auto mt-4 max-w-3xl text-xs leading-relaxed text-[var(--text-muted)]">
            The presenters in the video ads are AI avatars, like the one above. We write the
            angles, produce the creative and run the account.
          </p>
        </motion.section>

        {/* ── 7. The system, as a flow ──────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead
            step="05"
            title="What gets built, end to end"
            body="Five moving parts and one fork. Everything above plugs into this."
          />
          <div className="mt-6">
            <SystemFlow />
          </div>
        </motion.section>

        {/* ── 8. What's included ────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead step="06" title="Everything in the engagement" />
          <ul className="mt-6 grid max-w-4xl mx-auto grid-cols-1 sm:grid-cols-2 gap-3">
            {INCLUDED.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4"
              >
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-green-500" aria-hidden="true" />
                <span className="text-sm leading-relaxed text-[var(--text-main)]">{item}</span>
              </li>
            ))}
          </ul>
        </motion.section>

        {/* ── 9. The price ──────────────────────────────────────────── */}
        <section id="price" style={{ scrollMarginTop: '6rem' }}>
          {/* The 10% worked out shows here and on /pitch, not on the VSLs (Marcel, 2026-11-19). */}
          <PricingBlock explainPerformance />
        </section>

        {/* ── 10. After you sign ────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHead
            step="07"
            title="What happens after you say yes"
            body="So there are no surprises about how this runs."
          />
          <ol className="mt-6 max-w-3xl mx-auto space-y-3">
            {TIMELINE.map(({ Icon, when, title, body }) => (
              <li
                key={when}
                className="flex items-start gap-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5"
              >
                <span
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'rgba(34,197,94,0.1)',
                    border: '1px solid rgba(34,197,94,0.25)',
                  }}
                >
                  <Icon size={18} className="text-green-500" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-green-500">
                    {when}
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-bold text-[var(--text-main)]">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </motion.section>

        {/* ── 11. Objections, answered ───────────────────────────────── */}
        <DanielaFaq
          items={BOOKING_B_FAQ}
          badge="Before the call"
          heading={<>Everything else you were <span className="text-green-500">going to ask</span></>}
          intro="Read them, or play them and hear Daniela answer in her own voice. Either way the call can be about whether this fits, not about what it is."
        />

        {/* ── 11b. Anything the eight answers did not cover ──────────────
            The FAQ above is fixed: eight recorded answers, chosen in advance.
            Candor takes the question nobody anticipated, which is usually the
            one actually keeping them from signing. Plain link, no resume
            token — /candor is ungated and a blank merge field is a dead link.
        */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <a
            href="/candor"
            className="group inline-flex max-w-full flex-col items-center gap-3 rounded-3xl border px-6 py-7 transition-colors hover:border-blue-400/40 sm:px-10"
            style={{
              borderColor: 'rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.03)',
            }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">
              Ask anything
            </span>
            <span className="text-xl font-black tracking-tight text-[var(--text-main)] sm:text-2xl">
              Still have a question you&apos;d rather not{' '}
              <span className="text-green-500">ask on the call?</span>
            </span>
            <span className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)]">
              Candor answers it now — the price, the risk, what happens if it does not
              work. It tells you straight, and it tells you when it does not know.
            </span>
            <span className="mt-1 inline-flex items-center gap-2 text-sm font-bold text-blue-400">
              Open Candor
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </a>
        </motion.section>

        {/* ── 12. Close ──────────────────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <div className="relative max-w-4xl mx-auto overflow-hidden rounded-[1.5rem] md:rounded-[3rem] border border-[var(--glass-border)] bg-[var(--glass-bg)] p-6 md:p-20 backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-green-500/10 to-transparent" />
            <div className="relative z-10">
              <h2 className="mb-4 text-xl md:text-5xl font-bold leading-tight tracking-tight text-[var(--text-main)] md:mb-8">
                That is all of it.{' '}
                <br className="hidden md:block" />
                <span className="text-green-500">See you on the call.</span>
              </h2>
              <p className="mx-auto mb-6 max-w-2xl text-sm md:text-xl font-medium leading-relaxed text-[var(--text-muted)] md:mb-8">
                Nothing is being saved for a pitch. If something here does not work for your
                firm, say so on the call and we will part as friends.
              </p>
              <a
                href="mailto:mail@nexli.net"
                className="inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-green-600/25 transition-all hover:scale-105 hover:bg-green-500 active:scale-95 md:gap-3 md:px-10 md:py-5 md:text-lg"
              >
                <Mail size={16} className="md:h-5 md:w-5" />
                mail@nexli.net
              </a>
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  );
}

/** Numbered section heading, so the page reads as a sequence. */
function SectionHead({ step, title, body }: { step: string; title: string; body?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span className="inline-flex items-center gap-2">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-black text-green-500"
          style={{
            backgroundColor: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.3)',
          }}
        >
          {step}
        </span>
        <ArrowRight size={14} className="text-green-500/50" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight text-[var(--text-main)]">
        {title}
      </h2>
      {body && (
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--text-muted)]">{body}</p>
      )}
    </div>
  );
}
