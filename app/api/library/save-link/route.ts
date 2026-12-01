// ---------------------------------------------------------------------------
// /api/library/save-link: "Save" in the library (Marcel, 2026-12-01). Texts a
// prospect their library link, with their progress in it, so they can keep
// watching up to the call (components/library/SaveSheet).
//
// HOW THE TEXT GOES OUT. Not from here. This writes the link to the GHL
// contact's resume_url (the field the booking emails already use) and
// re-adds the tag 'library link requested'; a GHL workflow on that tag sends
// the SMS, so Marcel chooses the number and the wording in GHL. The tag is
// removed first, because GHL only fires "tag added" when it wasn't there.
// The progress ("4 of 15") also goes to library_progress, if that field
// exists in GHL, for the text to quote.
//
// WHO IT TEXTS. Only a lead who has booked a call:
//   - with the signed lead cookie (they came in from one of our links), that
//     lead; GET says whether we know them, so the sheet can offer one tap;
//   - otherwise the number they type, matched by its last ten digits
//     against the leads with a booked call.
// Never an arbitrary number, so it can't be used to text strangers. Typing
// a booked number does NOT set the lead cookie: a phone number is not proof
// of who you are, and the cookie opens that lead's pages.
//
// Same-origin only, and rate-limited per IP and per lead.
// ---------------------------------------------------------------------------
import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, isNotNull, sql } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { leads } from '@/lib/leads-schema';
import { DEMO_COOKIE, createDemoToken, verifyDemoToken } from '@/lib/demo-session';
import { AFTER_BOOKING_PATH } from '@/lib/demo-config';
import { ANGLE_PARAM, ROAS_BONUS_PARAM, isVslAngle } from '@/lib/advisory-config';
import { addContactTags, buildCustomFields, isGhlConfigured, removeContactTags, updateContactCustomFields, upsertContact } from '@/lib/ghl';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { digitsOf } from '@/lib/contact-validation';
import { SITE_URL } from '@/lib/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** The tag the GHL workflow listens for. */
const SAVE_TAG = 'library link requested';

const mask = (phone: string | null | undefined) => {
  const d = digitsOf(phone || '');
  return d.length >= 4 ? `•••-${d.slice(-4)}` : null;
};

/** Only from our own pages: a form elsewhere can't make us text anyone. */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get('host');
  } catch {
    return false;
  }
}

async function leadFromCookie(req: NextRequest) {
  const id = await verifyDemoToken(req.cookies.get(DEMO_COOKIE)?.value);
  if (!id) return null;
  const db = getDb();
  if (!db) return null;
  const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return lead ?? null;
}

/** Whether we already know who this is: the sheet then offers one tap. */
export async function GET(req: NextRequest) {
  try {
    const lead = await leadFromCookie(req);
    const phone = lead?.bookedCallAt ? mask(lead.phone) : null;
    return NextResponse.json(phone ? { known: true, phone } : { known: false });
  } catch {
    return NextResponse.json({ known: false });
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, reason: 'forbidden' }, { status: 403 });
  if (!checkRateLimit(`library-save:${getClientIp(req)}`, 6, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ ok: false, reason: 'limited' }, { status: 429 });
  }
  if (!isGhlConfigured()) return NextResponse.json({ ok: false, reason: 'unavailable' }, { status: 503 });
  const db = getDb();
  if (!db) return NextResponse.json({ ok: false, reason: 'unavailable' }, { status: 503 });

  let body: { phone?: unknown; seen?: unknown; angle?: unknown; roas?: unknown; answered?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: 'invalid' }, { status: 400 });
  }

  // Who: the cookie's lead, or a booked lead with the number they typed.
  let lead = typeof body.phone === 'string' ? null : await leadFromCookie(req);
  if (!lead) {
    const digits = digitsOf(typeof body.phone === 'string' ? body.phone : '');
    if (digits.length < 10 || digits.length > 15) return NextResponse.json({ ok: false, reason: 'invalid' }, { status: 400 });
    const last10 = digits.slice(-10);
    [lead] = await db
      .select()
      .from(leads)
      .where(and(isNotNull(leads.bookedCallAt), sql`right(regexp_replace(coalesce(${leads.phone}, ''), '\\D', '', 'g'), 10) = ${last10}`))
      .orderBy(desc(leads.bookedCallAt))
      .limit(1);
  }
  if (!lead?.bookedCallAt) return NextResponse.json({ ok: false, reason: 'not_found' }, { status: 404 });
  if (!lead.email) return NextResponse.json({ ok: false, reason: 'error' }, { status: 500 });
  if (!checkRateLimit(`library-save-lead:${lead.id}`, 3, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ ok: false, reason: 'limited' }, { status: 429 });
  }

  // The link: the library as they left it, behind the same signed resume
  // link the booking emails use, so tapping it also signs them back in.
  const q = new URLSearchParams();
  if (lead.firstName) q.set('name', lead.firstName);
  if (typeof body.angle === 'string' && isVslAngle(body.angle)) q.set(ANGLE_PARAM, body.angle);
  if (body.roas === true) q.set(ROAS_BONUS_PARAM, '1');
  if (typeof body.seen === 'string' && /^[0-9a-z]{3,600}$/.test(body.seen)) q.set('s', body.seen);
  const to = `${AFTER_BOOKING_PATH}?${q.toString()}`;
  const link = `${SITE_URL}/api/advisory-pricing/resume?t=${encodeURIComponent(await createDemoToken(lead.id))}&to=${encodeURIComponent(to)}`;

  const contact = await upsertContact({ email: lead.email, customFields: buildCustomFields({ resume_url: link }) });
  if (!contact.ok || !contact.data) {
    console.error(`[Library save] GHL upsert failed for lead ${lead.id}: ${contact.error}`);
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 502 });
  }
  const contactId = contact.data.id;
  // Best effort: the field may not exist in GHL, and the text works without it.
  if (typeof body.answered === 'string' && /^\d{1,3} of \d{1,3}$/.test(body.answered)) {
    await updateContactCustomFields(contactId, buildCustomFields({ library_progress: `${body.answered} questions answered` }));
  }
  await removeContactTags(contactId, [SAVE_TAG]);
  const tagged = await addContactTags(contactId, [SAVE_TAG]);
  if (!tagged.ok) {
    console.error(`[Library save] tag not added for contact ${contactId}: ${tagged.error}`);
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 502 });
  }

  return NextResponse.json({ ok: true, phone: mask(lead.phone) });
}
