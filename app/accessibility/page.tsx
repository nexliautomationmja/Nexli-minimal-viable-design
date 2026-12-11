// ---------------------------------------------------------------------------
// The accessibility statement (Marcel, 2026-12-11: "make sure our website is
// ADA compliant"). It says what standard the site is built to, what has
// been done, what isn't ours to fix, and how to reach a person when
// something doesn't work. Linked from every policy row (POLICY_LINKS).
//
// Keep it true. It says "partially conformant" (the W3C's own term)
// because the booking calendar and the video player are third-party code
// we don't control; never change it to "fully compliant". Every claim in
// section 2 was checked on 2026-12-11 with axe-core (WCAG 2.0/2.1/2.2 A and
// AA) across the sitemap and the funnel pages, and by keyboard. When the
// site changes in a way that touches one of them, re-run that check and
// move the "Last reviewed" date.
//
// No accessibility overlay widget, on purpose: they don't make a site
// conform, and sites using them are still sued (the FTC fined the best known
// one $1M in 2025 for claiming otherwise). The fixes are in the code.
// ---------------------------------------------------------------------------

import type { Metadata } from 'next';
import Link from 'next/link';
import { Accessibility } from 'lucide-react';
import LegalPage, { LegalSection, Strong, legalLinkClass } from '@/components/legal/LegalPage';
import { ADVISORY_PRODUCT_NAME } from '@/lib/advisory-config';
import { EMAIL, PHONE_DISPLAY, PHONE_E164 } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Accessibility Statement | Nexli Automation',
  description:
    'Nexli builds nexli.net to WCAG 2.1 Level AA. What we have done, what we are still working on, and how to reach us if something does not work for you.',
  alternates: { canonical: '/accessibility' },
};

const REVIEWED = 'December 11, 2026';

const Email = () => (
  <a href={`mailto:${EMAIL}`} className={legalLinkClass}>{EMAIL}</a>
);
const Phone = () => (
  <a href={`tel:${PHONE_E164}`} className={`${legalLinkClass} whitespace-nowrap`}>{PHONE_DISPLAY}</a>
);

export default function AccessibilityPage() {
  return (
    <LegalPage
      eyebrow="Accessibility"
      icon={Accessibility}
      title="Accessibility Statement"
      dateLine={`Last reviewed: ${REVIEWED}`}
      intro="We want everyone to be able to use nexli.net, including people who use a screen reader, a keyboard instead of a mouse, magnification, captions or other assistive technology."
    >
      <LegalSection title="1. The standard we build to" variant="feature">
        <p>
          We build this website to the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA, published by
          the World Wide Web Consortium. It is the standard U.S. courts and the Department of Justice refer to
          for website accessibility under the Americans with Disabilities Act.
        </p>
        <p className="mt-4">
          <Strong>Conformance status:</Strong> partially conformant. Our own pages are built and tested to
          WCAG 2.1 AA; a few tools we embed from other companies, listed in section 3, are outside our control
          and may not fully conform.
        </p>
      </LegalSection>

      <LegalSection title="2. What we have done" variant="card">
        <ul className="list-disc pl-6 space-y-3">
          <li>
            <Strong>Readable text:</Strong> text and its background meet WCAG AA contrast minimums.
          </li>
          <li>
            <Strong>Keyboard:</Strong> every page can be used with a keyboard alone. A &ldquo;Skip to main
            content&rdquo; link is the first thing you reach with the Tab key, and the control you are on is
            outlined.
          </li>
          <li>
            <Strong>Screen readers:</Strong> pages are marked up with headings and landmarks you can jump
            between; buttons, links and form fields have names; images carry text alternatives, and purely
            decorative ones are hidden.
          </li>
          <li>
            <Strong>Video:</Strong> our training and library videos have captions in the picture. If you need a
            transcript of any video on this site, ask and we will send one.
          </li>
          <li>
            <Strong>Zoom:</Strong> pages can be zoomed and reflow to a phone-width screen without losing content.
          </li>
          <li>
            <Strong>Testing:</Strong> we check our pages with automated accessibility testing (axe) against WCAG
            2.0, 2.1 and 2.2, Levels A and AA, and by hand with a keyboard, and we fix what we find.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. What we don't control">
        <ul className="list-disc pl-6 space-y-3">
          <li>
            <Strong>The booking calendar</Strong> is provided by Cal.com. If you can&apos;t use it, call{' '}
            <Phone /> or email <Email /> and we will book your call with you directly.
          </li>
          <li>
            <Strong>The video player</Strong> is provided by Mux.
          </li>
          <li>
            <Strong>The {ADVISORY_PRODUCT_NAME}</Strong> is a PDF. If it doesn&apos;t work with your assistive
            technology, ask and we will send its contents in a format that does.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Tell us if something doesn't work">
        <p>
          If any part of this site is hard to use, or you need information from it in another format, email{' '}
          <Email /> or call <Phone />. Tell us the page and what happened. We reply within two business days,
          and we will get you the information or service you were after while we fix the problem.
        </p>
        <p className="mt-4">
          You can also reach us through our <Link href="/contact" className={legalLinkClass}>Contact</Link> page.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
