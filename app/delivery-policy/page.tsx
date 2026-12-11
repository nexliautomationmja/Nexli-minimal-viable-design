// ---------------------------------------------------------------------------
// The delivery policy. The processor asks every merchant for one: when does
// the buyer get what they paid for, and how. Nexli ships nothing physical,
// so this covers digital delivery of the guide and service delivery of the
// Digital Rainmaker System.
//
// Keep it to what actually happens. The guide is EMAILED to every buyer —
// that is the one delivery path common to all of them (buyers who missed the
// qualifier bar land on /next-steps, which has no download button), so the
// policy promises the email and nothing more specific.
//
// The Rainmaker build list is Marcel's (2026-11-09). How long it takes is
// Marcel's of 2026-12-11, the same as the engagement letter: launch 7 to 14
// days after we have the client's materials, the build complete within 30
// days of signing at the outside (lib/agency-offer). It covers the website, the portal, the automations, A2P, the ad account
// and invoicing. It restates the Terms (section 3 and 6) and must not
// promise more than they do. Ownership and the end of an engagement follow
// the 2026-12-09 letter (lib/agency-offer: OWNERSHIP_TERMS_LEGAL,
// MAINTENANCE_PLAN_TERMS).
// ---------------------------------------------------------------------------

import type { Metadata } from 'next';
import Link from 'next/link';
import { Truck } from 'lucide-react';
import LegalPage, { LegalSection, Strong, legalLinkClass } from '@/components/legal/LegalPage';
import { ADVISORY_PRODUCT_NAME } from '@/lib/advisory-config';
import {
  AGENCY_LAUNCH_DAYS_OUTSIDE,
  AGENCY_LAUNCH_WINDOW,
  AGENCY_RETAINER_MONTHLY,
  AGENCY_RETAINER_PREPAY,
  MAINTENANCE_PLAN_TERMS,
  OWNERSHIP_TERMS_LEGAL,
  usd,
} from '@/lib/agency-offer';
import { EMAIL, PHONE_DISPLAY, PHONE_E164 } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Delivery Policy | Nexli Automation',
  description: `How and when Nexli delivers what you buy: the ${ADVISORY_PRODUCT_NAME} by email immediately after purchase, and the Digital Rainmaker System built in ${AGENCY_LAUNCH_WINDOW}.`,
  alternates: { canonical: '/delivery-policy' },
};

const Email = () => (
  <a href={`mailto:${EMAIL}`} className={legalLinkClass}>{EMAIL}</a>
);

/** What the build delivers, in Marcel's words: everything the system needs to run. */
const BUILD = [
  'Your website',
  'Your branded client portal, with invoicing connected',
  'The sales funnel and the qualifier in front of your calendar',
  'AI automations for intake, follow-up and reminders',
  'A2P 10DLC registration, so the system can text your prospects and clients',
  'Your advertising account, set up and ready to run',
  'The other tools the system needs, connected to each other',
];

export default function DeliveryPolicyPage() {
  return (
    <LegalPage
      eyebrow="Delivery"
      icon={Truck}
      title="Delivery Policy"
      dateLine="Effective Date: December 9, 2026"
      intro="Nexli sells a digital product and a done-for-you service. Nothing is shipped: there are no physical goods, shipping charges or delivery addresses involved in any purchase."
    >
      <LegalSection title={`1. ${ADVISORY_PRODUCT_NAME} (digital product)`} variant="feature">
        <ul className="list-disc pl-6 space-y-3">
          <li>
            <Strong>What you get:</Strong> a single PDF guide.
          </li>
          <li>
            <Strong>How it is delivered:</Strong> by email, as an attachment, to the email address you enter
            at checkout.
          </li>
          <li>
            <Strong>When:</Strong> immediately after your payment goes through. It usually arrives within a
            few minutes.
          </li>
          <li>
            <Strong>If it has not arrived within an hour:</Strong> check your spam or promotions folder, then
            email <Email /> or call{' '}
            <a href={`tel:${PHONE_E164}`} className={`${legalLinkClass} whitespace-nowrap`}>{PHONE_DISPLAY}</a>.
            We resend it within one business day.
          </li>
          <li>
            <Strong>Access:</Strong> the file is yours to keep. There is no login, no subscription and no
            expiry.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="2. Digital Rainmaker System (service)" variant="card">
        <ul className="list-disc pl-6 space-y-3">
          <li>
            <Strong>When work starts:</Strong> at a kickoff call, once the agreement is signed and the first
            month&apos;s {usd(AGENCY_RETAINER_MONTHLY)} fee (or the {usd(AGENCY_RETAINER_PREPAY)} six-month
            prepayment) has arrived in our account. There is no setup fee. A card payment clears at once; a
            wire usually arrives the same or next business day, and an ACH transfer usually takes one to three
            business days.
          </li>
          <li>
            <Strong>How long the build takes:</Strong> {AGENCY_LAUNCH_WINDOW} once we have the assets,
            account access and approvals we need from you, and {AGENCY_LAUNCH_DAYS_OUTSIDE} days from signing at
            the outside if they are slow to come back. In that time we build and set up:
            <ul className="list-[circle] pl-6 mt-2 space-y-1">
              {BUILD.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
          <li>
            <Strong>What sets the pace:</Strong> the {AGENCY_LAUNCH_WINDOW} assume you send the assets,
            account access and approvals we ask for when we ask for them; the {AGENCY_LAUNCH_DAYS_OUTSIDE} days
            are the fallback when they take longer. Two steps also need approval from
            third parties we do not control: the carriers&apos; review of the A2P 10DLC registration, and the
            ad platform&apos;s review of your advertising account. A delay on either moves launch by the same
            amount.
          </li>
          <li>
            <Strong>Launch:</Strong> the day the build is complete and your ads go live. Billing and your term
            start earlier, at signing: the build runs inside your first month.
          </li>
          <li>
            <Strong>Every month after launch:</Strong> we maintain your website, portal and automations; make
            changes to the funnels, ads and automations as they are needed; run your ad campaigns, with the
            advertising budget you pay directly to Meta on your own card (it never passes through us); and send
            a weekly written update on where the budget went and what it produced.
          </li>
          <li>
            <Strong>Hosting:</Strong> not part of our fees. You pay your hosting provider directly.
          </li>
          <li>
            <Strong>What you own:</Strong> {OWNERSHIP_TERMS_LEGAL}
          </li>
          <li>
            <Strong>When it ends:</Strong> our upkeep and management stop. {MAINTENANCE_PLAN_TERMS} We hand
            over any account access we hold for you and remove our own, as set out in our{' '}
            <Link href="/terms" className={legalLinkClass}>Terms and Conditions</Link>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Questions">
        <p>
          Anything not covered here, contact us through our <Link href="/contact" className={legalLinkClass}>Contact</Link>{' '}
          page. Prices and plans are on our <Link href="/pricing" className={legalLinkClass}>Pricing</Link> page,
          and refunds are covered by our <Link href="/refund-policy" className={legalLinkClass}>Refund Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
