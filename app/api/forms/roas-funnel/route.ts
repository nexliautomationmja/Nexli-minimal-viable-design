// ---------------------------------------------------------------------------
// /roas's last step: their answers (Meta ad spend, revenue, name, email).
// See lib/roas-funnel for the funnel.
//
// Same shape as /api/forms/roas-calc: rate limit, validate, insert the lead,
// then GoHighLevel, never able to fail the visitor's request. Then:
//
//   - Whether they go on to the video is decided HERE, from their answers
//     (ad spend, then revenue), and returned. The page sends a firm that fits
//     to the video and anyone else straight into the calculator.
//   - A firm that fits gets the tag SEND_TAG, taken off and put back each
//     time, so the GHL workflow on it emails them the calculator on every
//     finish (the page tells them it is on its way). The same trick as the
//     library's Save button (app/api/library/save-link).
//   - Meta's Lead (CAPI, deduped with the pixel by event_id) goes ONLY for
//     a firm that qualifies, so campaigns on this funnel optimise toward
//     firms that fit. Everyone else is a lead in the database and GHL, and
//     nothing in Meta.
// ---------------------------------------------------------------------------
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { getDb } from '@/lib/db';
import { leads } from '@/lib/leads-schema';
import { resolvePartnerRef } from '@/lib/partner-ref-server';
import { sendCAPIEvent } from '@/lib/meta-capi';
import { EMAIL_RE } from '@/lib/contact-validation';
import {
  addContactNote,
  addContactTags,
  buildCustomFields,
  isGhlConfigured,
  removeContactTags,
  upsertContact,
} from '@/lib/ghl';
import { saveGhlContactId } from '@/lib/ghl-sync';
import { getSiteUrl } from '@/lib/site';
import { ROAS_CALCULATOR_PATH } from '@/lib/advisory-config';
import {
  MAX_AD_SPEND,
  OVER_15K_MIN,
  ROAS_FUNNEL_CONTENT_NAME,
  ROAS_FUNNEL_FORM_SOURCE,
  ROAS_FUNNEL_PATH,
  cleanCount,
  isRevenueBand,
  isSpendBand,
  notAFitReason,
  spendLabel,
} from '@/lib/roas-funnel';

/**
 * GHL tags. 'roas funnel' on everyone; then which way they went, and their
 * spend band, so a workflow or a smart list can pick either out.
 */
const TAG = 'roas funnel';
const TAG_QUALIFIED = 'roas funnel qualified';
const TAG_NOT_A_FIT = 'roas funnel not a fit';
/**
 * The GHL workflow's trigger: "email them the ROAS calculator". Only a firm
 * that fits gets it (anyone else is already in the calculator), and it is
 * removed and re-added on every finish so a second finish sends again.
 * Never remove the tag from the workflow's trigger without changing this.
 */
const SEND_TAG = 'roas calculator email';

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`form-roas-funnel:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const firstName = str(body.firstName, 100);
  const email = str(body.email, 200);
  const firmName = str(body.firmName, 200);
  if (!firstName) return NextResponse.json({ error: 'Add your first name.' }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });

  const band = body.spendBand;
  const revenue = body.revenue;
  if (!isSpendBand(band) || !isRevenueBand(revenue)) {
    return NextResponse.json({ error: 'Go back and answer each question.' }, { status: 400 });
  }
  const exactRaw = band === '15k-plus' ? cleanCount(body.spendExact, MAX_AD_SPEND) : 0;
  const spendExact = exactRaw >= OVER_15K_MIN ? exactRaw : null;

  const reason = notAFitReason(band, revenue);
  const qualified = reason === null;

  const eventId = typeof body.event_id === 'string' ? body.event_id.slice(0, 100) : null;
  const attribution = (body.attribution && typeof body.attribution === 'object' ? body.attribution : {}) as Record<
    string,
    string | null | undefined
  >;
  const partnerRef = await resolvePartnerRef(attribution);
  const userAgent = req.headers.get('user-agent') || '';
  const spendText = spendLabel(band, spendExact);

  const db = getDb();
  let leadId: string | null = null;
  if (db) {
    try {
      const [row] = await db
        .insert(leads)
        .values({
          email,
          firstName,
          firmName: firmName || null,
          annualRevenue: revenue,
          leadScore: qualified ? 'qualified' : 'disqualified',
          disqualifyReason:
            reason === 'ad-spend' ? 'Meta ad spend under $5K a month' : reason === 'revenue' ? 'Revenue under $750K' : null,
          formSource: ROAS_FUNNEL_FORM_SOURCE,
          fbclid: attribution.fbclid || null,
          fbp: attribution.fbp || null,
          fbc: attribution.fbc || null,
          utmSource: attribution.utm_source || null,
          utmMedium: attribution.utm_medium || null,
          utmCampaign: attribution.utm_campaign || null,
          utmTerm: attribution.utm_term || null,
          utmContent: attribution.utm_content || null,
          landingPage: attribution.landing_page || null,
          referrer: attribution.referrer || null,
          partnerRef,
          metaEventId: qualified ? eventId : null,
          ipAddress: ip,
          userAgent,
        })
        .returning({ id: leads.id });
      leadId = row?.id ?? null;
    } catch {
      console.error('[ROAS Funnel] DB insert failed');
    }
  }

  if (isGhlConfigured()) {
    (async () => {
      const contact = await upsertContact({
        email,
        firstName,
        companyName: firmName || null,
        tags: [TAG, qualified ? TAG_QUALIFIED : TAG_NOT_A_FIT, `meta spend ${band}`],
        customFields: buildCustomFields({ partner: partnerRef }),
        source: ROAS_FUNNEL_CONTENT_NAME,
        attribution,
      });
      if (!contact.ok || !contact.data) return;
      if (leadId) await saveGhlContactId(leadId, contact.data.id);
      const lines = [
        `ROAS Funnel: ${
          qualified
            ? 'QUALIFIED. Sent to the video; the ROAS calculator goes by email'
            : `not a fit (${reason === 'ad-spend' ? 'Meta spend under $5K' : 'revenue under $750K'}). Sent straight to the ROAS calculator`
        }`,
        `Meta ad spend: ${spendText}`,
        `Annual revenue: ${revenue}`,
        `Calculator: ${getSiteUrl()}${ROAS_CALCULATOR_PATH}`,
      ];
      await addContactNote(contact.data.id, lines.join('\n'));
      if (qualified) {
        await removeContactTags(contact.data.id, [SEND_TAG]);
        const tagged = await addContactTags(contact.data.id, [SEND_TAG]);
        if (!tagged.ok) console.error(`[ROAS Funnel] '${SEND_TAG}' not added for contact ${contact.data.id}: ${tagged.error}`);
      }
    })().catch(() => {});
  }

  if (qualified && eventId) {
    sendCAPIEvent({
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: 'website',
      event_source_url: attribution.landing_page || `${getSiteUrl()}${ROAS_FUNNEL_PATH}`,
      user_data: {
        em: email,
        fn: firstName,
        fbp: attribution.fbp || undefined,
        fbc: attribution.fbc || undefined,
        client_ip_address: ip !== 'unknown' ? ip : undefined,
        client_user_agent: userAgent || undefined,
      },
      custom_data: { content_name: ROAS_FUNNEL_CONTENT_NAME, lead_score: 'qualified' },
    }).catch(() => {});
  }

  return NextResponse.json({ ok: true, qualified });
}
