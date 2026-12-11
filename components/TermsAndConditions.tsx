import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import LegalPage, { LegalSection, Strong, legalLinkClass } from './legal/LegalPage';
import { ADVISORY_PRICE_DISPLAY, ADVISORY_REFUND_DAYS } from '../lib/advisory-config';
import {
    AD_BUDGET_TERMS,
    AGENCY_LAUNCH_DAYS_OUTSIDE,
    AGENCY_LAUNCH_WINDOW,
    AGENCY_FINAL_PAYMENT_ORDINAL,
    AGENCY_MAINTENANCE_MONTHLY,
    AGENCY_MAINTENANCE_NOTICE_DAYS,
    AGENCY_MIN_AD_BUDGET,
    AGENCY_PREPAY_SAVING,
    AGENCY_RETAINER_MONTHLY,
    AGENCY_RETAINER_PREPAY,
    AGENCY_RENEWAL_NOTICE_DAYS,
    AGENCY_RETAINER_TERM_MONTHS,
    PAYMENT_METHODS,
    PERFORMANCE_DEFINITION_PLAIN,
    PERFORMANCE_EXAMPLE,
    PERFORMANCE_RULE,
    usd,
} from '../lib/agency-offer';
import { ADDRESS_LINES, EMAIL, LEGAL_NAME, PHONE_DISPLAY, PHONE_E164 } from '../lib/site';

// ---------------------------------------------------------------------------
// The Terms. /refund-policy, /delivery-policy and /pricing restate parts of
// it and must never say more or less than it does; every figure comes from
// lib/agency-offer so they cannot quote different numbers.
//
// The Digital Rainmaker System terms are THE RETAINER (lib/agency-offer.ts,
// Marcel, 2026-11-19): $10,000 a month from signing, no setup fee, a
// six-month term that renews for six months unless cancelled before it
// ends, or $50,000 to prepay the six months; 10% performance pay on agreed,
// attributable net revenue (greater-of, credited not added); the ad budget
// paid by the client directly to Meta; every charge by card, ACH or wire;
// nothing refundable; the client owns what is built (except the ad
// creative) and pays its own hosting.
//
// 2026-12-09 (Marcel; the portal's new $10,000/month letter, summarised in
// lib/agency-offer): no early cancellation, with 30 days' written notice to
// stop a renewal; what Nexli builds becomes the client's once the six months
// are paid (at once with the prepayment); and the $3,000/month Maintenance
// Plan to keep it running after the engagement ends.
//
// History: 2026-11-09 to 11-19 this page sold a $40,000 setup fee (it was
// $32,000 until 11-16), $9,997 a month with a $5,000 ad budget Nexli held
// and placed, an $82,000 annual plan and a first-month ad bonus. All of it
// is retired.
// ---------------------------------------------------------------------------

const TermsAndConditions: React.FC = () => (
    <LegalPage
        eyebrow="Partnership Terms"
        icon={FileText}
        title="Terms & Conditions"
        dateLine="Effective Date: December 9, 2026"
    >
        <LegalSection title="1. Scope of Service">
            <p>
                Nexli Automation LLC (&quot;Nexli&quot;) builds and runs the Digital Rainmaker System for CPA and accounting firms: a website, a branded client portal, a sales funnel, AI automations, and the paid advertising that drives them. Nexli also sells a digital guide, the Book of Business Accelerator. By using this website or buying from Nexli, you agree to these terms. A Digital Rainmaker System engagement is also made under a written agreement signed by both parties; these terms describe the same commitments, and if the two ever differ, the signed agreement governs.
            </p>
        </LegalSection>

        <LegalSection title="2. Fees and Payment" variant="feature">
            {/* Was a bare "All sales are final." above both products, which
                contradicted the 30-day refund on the guide in this same
                section. A card processor's underwriter reads that as two
                refund policies. It now covers only what it means to. */}
            <p className="text-[var(--text-main)] font-medium">
                The Digital Rainmaker System is sold under a signed agreement and billed by invoice: a monthly agency fee, or the six months paid up front, plus performance pay. There is no setup fee. All prices are in US dollars. Its fees are non-refundable, except for billing errors (section 4). The Book of Business Accelerator carries a {ADVISORY_REFUND_DAYS}-day refund, described under Digital Products.
            </p>
            <ul className="list-disc pl-6 space-y-3">
                <li>
                    <Strong>Monthly Agency Fee:</Strong> {usd(AGENCY_RETAINER_MONTHLY)} a month, the agency minimum. Billing begins at signing: the first month&apos;s fee is due when the agreement is signed, and each later month&apos;s fee is due monthly after that. It pays for the build (the website, client portal, sales funnel, AI automations, A2P 10DLC registration for business text messaging, the advertising account, invoicing, and the other tools the system needs) and for Nexli&apos;s upkeep and management of the whole system: maintaining the website, portal and automations, making changes to the funnels, ads and automations throughout the term, and running the ad campaigns. There is no separate setup fee. Monthly fees are non-refundable once charged.
                </li>
                <li>
                    <Strong>Six-Month Prepayment:</Strong> Instead of paying monthly, the client may pay the {AGENCY_RETAINER_TERM_MONTHS}-month term up front: {usd(AGENCY_RETAINER_PREPAY)}, due at signing, in place of {AGENCY_RETAINER_TERM_MONTHS} monthly fees of {usd(AGENCY_RETAINER_MONTHLY)} (a saving of {usd(AGENCY_PREPAY_SAVING)}). The prepayment is non-refundable, in whole and in part.
                </li>
                <li>
                    <Strong>Performance Pay:</Strong> {PERFORMANCE_RULE} Any performance invoice is issued as the signed agreement sets out, and is non-refundable once charged. &quot;Agreed, attributable net revenue&quot; has the meaning given to it in the signed agreement; it is not the client&apos;s total revenue. {PERFORMANCE_DEFINITION_PLAIN} {PERFORMANCE_EXAMPLE}
                </li>
                <li>
                    <Strong>Advertising Budget:</Strong> {AD_BUDGET_TERMS} The client pays the advertising platform for it directly; Nexli does not collect, hold or place it, does not invoice it, and cannot refund it. It is at least {usd(AGENCY_MIN_AD_BUDGET)} a month while the engagement runs.
                </li>
                <li>
                    <Strong>How Each Charge Is Paid:</Strong> {PAYMENT_METHODS} Work begins once the first month&apos;s fee, or the six-month prepayment, has arrived in Nexli&apos;s account.
                </li>
                <li>
                    <Strong>One System, One Fee:</Strong> The fees are for the complete system. Parts of it cannot be removed, paused or priced separately, and fees are not reduced if the client chooses not to use part of it.
                </li>
                <li>
                    <Strong>Hosting:</Strong> Nexli&apos;s fees do not include hosting. The client pays the hosting provider directly.
                </li>
                <li>
                    <Strong>Initial Term:</Strong> {AGENCY_RETAINER_TERM_MONTHS} months, beginning at signing. There is no early cancellation: the client cannot end the engagement before the end of a term, and the fees falling due within that term, including any performance pay for its months, are owed in full even if the client stops using the services.
                </li>
                <li>
                    <Strong>Renewal:</Strong> At the end of the initial term, and of each renewal term, the engagement renews for a further {AGENCY_RETAINER_TERM_MONTHS} months unless either party gives written notice of non-renewal at least {AGENCY_RENEWAL_NOTICE_DAYS} days before the end of the then-current term. Notice may be given at any time but takes effect only at the end of a term: notice given at least {AGENCY_RENEWAL_NOTICE_DAYS} days before the current term ends ends the engagement at the end of that term, and later notice ends it at the end of the following term. Notice is given in writing to <strong>{EMAIL}</strong>. No partial-month or partial-term refunds are issued.
                </li>
                <li>
                    <Strong>Maintenance Plan (optional, after the engagement):</Strong> A client that owns its system (section 6) may keep it running after the engagement ends for {usd(AGENCY_MAINTENANCE_MONTHLY)} a month plus metered usage, billed monthly by autopay, month to month, as set out in section 6.
                </li>
            </ul>
            <h3 className="text-xl font-bold text-[var(--text-main)] pt-4">Digital Products</h3>
            <p>
                The <Strong>Book of Business Accelerator</Strong> is a one-time purchase of {ADVISORY_PRICE_DISPLAY} USD. It is a digital product delivered immediately on purchase as a single PDF guide, sent by email to the address supplied at checkout. There is no subscription, no recurring charge, and nothing to cancel. The client receives their own copy of the file and may use it within their firm indefinitely; the client may not resell, redistribute, or publish the materials. Because the product is delivered instantly, the client is asked to waive the statutory withdrawal period where one would otherwise apply. Nexli nonetheless offers a full refund within {ADVISORY_REFUND_DAYS} days of purchase, for any reason, on request by reply to the purchase receipt or by email to <strong>{EMAIL}</strong>; refunds are issued to the original payment method and the client is not required to delete the files. The guide is a pricing and process framework for licensed practitioners; it is not tax, legal or accounting advice, and the client remains solely responsible for the fees they quote and the positions they take. Purchase of this product does not entitle the client to any Nexli service engagement. Eligibility for the Digital Rainmaker System is assessed separately and Nexli may decline to offer it.
            </p>
        </LegalSection>

        <LegalSection title="3. Delivery Policy" id="delivery">
            <p>
                Nexli does not sell or ship physical goods. The Book of Business Accelerator is delivered by email to the address supplied at checkout, immediately after payment, and usually arrives within a few minutes; if it has not arrived within an hour, contact us and we will resend it within one business day. For the Digital Rainmaker System, work begins at a kickoff call once the agreement is signed and the first month&apos;s fee (or the {usd(AGENCY_RETAINER_PREPAY)} six-month prepayment) is paid. Launch is targeted {AGENCY_LAUNCH_WINDOW} after Nexli receives the assets, access and approvals requested, and the build is completed within {AGENCY_LAUNCH_DAYS_OUTSIDE} days of signing. That timeline depends on the client supplying the assets, access and approvals requested, and on reviews Nexli does not control, such as the carriers&apos; review of the A2P 10DLC registration and the ad platforms&apos; review of the advertising account. Launch is the day the ads go live. Billing and the term begin at signing, not at launch: the build runs inside the first month. Upkeep and campaign management are delivered throughout each month after launch. The full policy is on our{' '}
                <Link href="/delivery-policy" className={legalLinkClass}>Delivery Policy</Link> page.
            </p>
        </LegalSection>

        <LegalSection title="4. Refunds and Cancellations" id="refunds">
            <p>
                Refunds and cancellations are governed by section 2 above and set out in full, with how to request one, on our{' '}
                <Link href="/refund-policy" className={legalLinkClass}>Refund Policy</Link> page. In short: the Book of Business Accelerator may be refunded in full within {ADVISORY_REFUND_DAYS} days of purchase for any reason. Digital Rainmaker System fees are non-refundable: the {usd(AGENCY_RETAINER_MONTHLY)} monthly agency fee once charged, the {usd(AGENCY_RETAINER_PREPAY)} six-month prepayment, and any performance pay invoice. The advertising budget is paid by the client directly to the advertising platform and never passes through Nexli, so it is not Nexli&apos;s to refund. There is no early cancellation: notice of non-renewal takes effect at the end of a term, as section 2 sets out, and the fees for the rest of that term remain payable. Maintenance Plan fees are non-refundable once charged. Duplicate or mistaken charges are always refunded in full.
            </p>
        </LegalSection>

        <LegalSection title="5. SMS Communications (A2P 10DLC)" variant="card">
            <p>
                If you opt-in to receive SMS notifications from Nexli through our web forms:
            </p>
            <ul className="list-disc pl-6 space-y-2">
                <li><strong>Age Requirement:</strong> You must be 18 years of age or older to consent to SMS communications.</li>
                <li>You agree to receive automated messages including appointment reminders, account alerts, and strategy session confirmations.</li>
                <li><strong>Message & Data Rates:</strong> Message and data rates may apply.</li>
                <li><strong>Frequency:</strong> Message frequency may vary based on your interaction with our systems.</li>
                <li><strong>Help:</strong> Text <span className="text-blue-500 font-bold">HELP</span> at any time for assistance, or contact us at <strong>{EMAIL}</strong>.</li>
                <li><strong>Opt-Out:</strong> Text <span className="text-blue-500 font-bold">STOP</span> to <strong>+1 321-241-2945</strong> to cancel. You will receive one final text confirming your request.</li>
                <li><strong>Carrier Disclaimer:</strong> Carriers are not liable for delayed or undelivered messages.</li>
            </ul>
            <p className="text-sm mt-4">
                For more information on how we handle your data, please review our{' '}
                <Link href="/privacy" className={legalLinkClass}>Privacy Policy</Link>.
            </p>
        </LegalSection>

        <LegalSection title="6. Ownership and Intellectual Property">
            {/* Was a licence: "Nexli owns the client portal software, the
                website framework... grants the client a licence for the
                duration of the active subscription", and the site could be
                taken offline 30 days after termination. Marcel, 2026-11-09:
                the client owns the website, the build and the portal, and
                pays its own hosting; the monthly is upkeep, not rent. */}
            {/* Marcel, 2026-12-09 (the new letter's 6(a)): what Nexli builds
                becomes the client's once the initial term is paid in full,
                at once with the prepayment. Since there is no early
                cancellation, a client that pays its term always ends up
                owning it. */}
            <p>
                The client always owns its domain name, its content and brand assets (logos, colors, photography and copy), its advertising account (including its history, audiences and data), and all client data. What Nexli builds for the client (the website, the client portal and dashboard, the sales funnel and the automations) becomes the client&apos;s once the {AGENCY_RETAINER_TERM_MONTHS}-month initial term is paid in full: on Nexli&apos;s receipt of the {usd(AGENCY_RETAINER_PREPAY)} six-month prepayment, or otherwise of the {AGENCY_FINAL_PAYMENT_ORDINAL} monthly agency fee. Until then Nexli owns them, and the client may use them while the engagement is in effect. Nexli&apos;s fees pay for building them and for Nexli&apos;s upkeep and management of them.
            </p>
            {/* Marcel, 2026-11-09: Nexli keeps the ad creative. It makes a
                great deal of it inside each ad account, and sorting it out
                to hand over per client is not workable. Everything else
                stays the client's. Keep in step with /delivery-policy,
                /pricing, lib/booking-faq and ENGAGEMENT_TERMS in lib/site. */}
            <p>
                <Strong>Ad Creative:</Strong> The ad creative Nexli produces for the client&apos;s campaigns (the videos and images) remains Nexli&apos;s property, along with the tools Nexli uses to make it. The client keeps its advertising account, including its history, audiences and data.
            </p>
            <p>
                <Strong>Nexli&apos;s Platform:</Strong> The client portal, dashboard and automations are configured for the client and run on Nexli&apos;s platform. The software, platform, workflows, templates, methods and know-how Nexli uses to build and run them remain Nexli&apos;s, and the client may use them while the engagement, or the Maintenance Plan, is in effect. Nexli may reuse its general know-how, methods and templates that are not specific to the client.
            </p>
            <p>
                <Strong>When the Engagement Ends:</Strong> Nexli&apos;s upkeep and management stop, and the client then has two options. (i) <Strong>Maintenance Plan:</Strong> a client that owns its system may, by written request before the engagement ends, keep its client portal, dashboard and automations running on Nexli&apos;s platform, and its website maintained, for {usd(AGENCY_MAINTENANCE_MONTHLY)} a month. It covers the hosting and computing on Nexli&apos;s platform that keep the system running, and Nexli&apos;s software updates, security updates and technical support for it. Usage is billed in addition: the text messages, phone calls, emails and AI usage the system generates, at Nexli&apos;s then-current rates, itemized on each monthly invoice. It does not include advertising management, creative production or new work, and no performance pay accrues under it. It is billed monthly by autopay, runs month to month, and either party may end it with {AGENCY_MAINTENANCE_NOTICE_DAYS} days&apos; written notice. (ii) Otherwise, the portal, dashboard and automations stop when the engagement ends (or when the Maintenance Plan ends). Within 30 days after that, at the client&apos;s request, Nexli delivers an export of the client&apos;s data and, if the client owns its website, a complete copy of it (its pages, copy and images) to host with any provider, and hands over any access it holds to the client&apos;s domain, DNS and advertising accounts; Nexli then removes its own access. The client keeps what it owns; the ad creative remains Nexli&apos;s. Web hosting is the client&apos;s own throughout, paid directly to its hosting provider.
            </p>
            <p>
                Nexli may reference the client&apos;s website in its portfolio unless the client opts out in writing.
            </p>
        </LegalSection>

        <LegalSection title="7. Limitation of Liability">
            <p>
                Nexli shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, or goodwill, arising out of your use of our services.
            </p>
        </LegalSection>

        <LegalSection title="8. Governing Law and Dispute Resolution">
            {/* TODO legal review */}
            <p>
                These Terms shall be governed by and construed in accordance with the laws of the State of Florida, without regard to its conflict-of-law principles. Any dispute, claim, or controversy arising out of or relating to these Terms or the services shall be resolved by binding arbitration administered by the American Arbitration Association (AAA) under its Commercial Arbitration Rules. The arbitration shall take place in Florida, and judgment on the award may be entered in any court of competent jurisdiction. Either party may seek injunctive relief in a court of competent jurisdiction to protect its intellectual property or confidential information.
            </p>
        </LegalSection>

        <LegalSection title="9. Contact">
            <p>Questions about these Terms, an order or a charge:</p>
            <address className="not-italic pl-6 space-y-1">
                <p><Strong>{LEGAL_NAME}</Strong></p>
                <p>{ADDRESS_LINES[0]}</p>
                <p>{ADDRESS_LINES[1]}</p>
                <p>Email: <a href={`mailto:${EMAIL}`} className={legalLinkClass}>{EMAIL}</a></p>
                <p>Phone: <a href={`tel:${PHONE_E164}`} className={legalLinkClass}>{PHONE_DISPLAY}</a></p>
            </address>
        </LegalSection>

        <section className="pt-8 mt-8 border-t border-[var(--glass-border)]">
            <p className="text-center text-sm">
                Related: <Link href="/privacy" className={legalLinkClass}>Privacy Policy</Link> ·{' '}
                <Link href="/refund-policy" className={legalLinkClass}>Refund Policy</Link> ·{' '}
                <Link href="/delivery-policy" className={legalLinkClass}>Delivery Policy</Link> ·{' '}
                <Link href="/pricing" className={legalLinkClass}>Pricing</Link> ·{' '}
                <Link href="/contact" className={legalLinkClass}>Contact</Link>
            </p>
        </section>
    </LegalPage>
);

export default TermsAndConditions;
