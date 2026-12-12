// ---------------------------------------------------------------------------
// Books the VSL call straight from the step questions, no Confirm (Marcel,
// 2026-12-12: "There should be no confirm soon as they push through their
// info it should take them right to the educational library page").
//
// The page has the time (QuickSlotPicker) and every answer Cal's form asks
// (BookingSteps); this makes the booking with Cal's public v2 bookings
// endpoint (no key for a public event type), as Cal's own form would. So
// everything after a booking is as it always was: Cal sends its signed
// BOOKING_CREATED webhook, and app/api/cal/booking does the database row,
// GHL, the booking note and Meta's CAPI events from the metadata this sends
// (the Schedule and Lead event ids the page fires the pixel with).
//
// The gate is enforced here too (lib/booking-gate): revenue under the floor
// or not a decision maker gets a 403 and no booking.
//
// Answers:
//   200 { ok: true, uid }       booked
//   409 { reason: 'taken' }     the time went; pick another
//   403 { reason: 'revenue' | 'role' }
//   4xx/5xx { reason: 'error' } anything else; the page falls back to
//                               Cal's own form, filled in
// ---------------------------------------------------------------------------
import { NextRequest, NextResponse } from 'next/server';
import { VSL_CAL_LINK } from '@/lib/demo-config';
import { bookingStop } from '@/lib/booking-gate';
import { EMAIL_RE, toE164 } from '@/lib/contact-validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Cal's metadata rules: at most 50 keys, keys to 40 characters, values to 500. */
function cleanMetadata(v: unknown): Record<string, string> {
  if (!v || typeof v !== 'object') return {};
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 50)) {
    if (typeof val === 'string' && val && /^[\w-]{1,40}$/.test(k)) out[k] = val.slice(0, 500);
  }
  return out;
}

function validTimeZone(tz: string): string {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return tz;
  } catch {
    return 'America/New_York';
  }
}

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(`cal-book:${getClientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ ok: false, reason: 'error' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 400 });
  }

  const slot = str(body.slot, 40);
  const start = new Date(slot);
  const name = str(body.name, 100);
  const email = str(body.email, 200).toLowerCase();
  const phone = toE164(str(body.phone, 40));
  const role = str(body.role, 200);
  const revenue = str(body.revenue, 100);
  const website = str(body.website, 300);
  const bottleneck = str(body.bottleneck, 1000);
  const timeZone = validTimeZone(str(body.timeZone, 64) || 'America/New_York');
  if (!slot || Number.isNaN(start.getTime()) || start.getTime() < Date.now() || !name || !EMAIL_RE.test(email) || !phone || !role || !revenue) {
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 400 });
  }

  const stop = bookingStop(role, revenue);
  if (stop) return NextResponse.json({ ok: false, reason: stop }, { status: 403 });

  const [username, eventTypeSlug] = VSL_CAL_LINK.split('/');
  const responses: Record<string, string> = { 'decision-maker': role, 'annual-revenue': revenue };
  if (website) responses['Website-URL'] = website;
  if (bottleneck) responses['main-bottleneck'] = bottleneck;

  try {
    const res = await fetch('https://api.cal.com/v2/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cal-api-version': '2024-08-13' },
      body: JSON.stringify({
        start: start.toISOString(),
        eventTypeSlug,
        username,
        attendee: { name, email, timeZone, phoneNumber: phone, language: 'en' },
        bookingFieldsResponses: responses,
        metadata: cleanMetadata(body.metadata),
      }),
      signal: AbortSignal.timeout(15000),
    });
    const json = (await res.json().catch(() => null)) as {
      status?: string;
      data?: { uid?: string } | Array<{ uid?: string }>;
      error?: { message?: string; code?: string };
    } | null;
    if (res.ok && json?.status === 'success') {
      const data = Array.isArray(json.data) ? json.data[0] : json.data;
      return NextResponse.json({ ok: true, uid: data?.uid ?? '' });
    }
    const message = `${json?.error?.code ?? ''} ${json?.error?.message ?? ''}`.trim();
    console.error(`[Cal book] ${res.status} ${message.slice(0, 300)}`);
    // The time is gone (someone else took it, or it is no longer offered).
    if (res.status === 409 || /no_available_users|not available|already has booking|booking_time_out_of_bounds|outside|taken|unavailable/i.test(message)) {
      return NextResponse.json({ ok: false, reason: 'taken' }, { status: 409 });
    }
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 502 });
  } catch {
    console.error('[Cal book] request failed');
    return NextResponse.json({ ok: false, reason: 'error' }, { status: 502 });
  }
}
