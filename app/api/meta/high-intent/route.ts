import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { leads } from '@/lib/leads-schema';
import { vslTracking } from '@/lib/vsl-schema';
import { sendCAPIEvent, type CAPIEvent } from '@/lib/meta-capi';
import { readDemoLead } from '@/lib/demo-session';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { SITE_URL } from '@/lib/site';
import { AFTER_BOOKING_PATH } from '@/lib/demo-config';
import { revenueBelowFloor } from '@/lib/revenue-floor';
import {
  HIGH_INTENT_EVENT,
  HIGH_INTENT_LIBRARY_POST,
  HIGH_INTENT_MARKER,
  HIGH_INTENT_TAG,
  HIGH_INTENT_TRAINING_PCT,
  VSL_SESSION_RE,
} from '@/lib/meta-high-intent';
import { addContactTags, findContactIdByEmail, isGhlConfigured } from '@/lib/ghl';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * POST /api/meta/high-intent: sends Meta's HighIntentLead once the
 * person has watched 75% of the training, booked, and reached the
 * library's 3rd post (HIGH_INTENT_LIBRARY_POST, the price). Why one event, and how the three are tied to one
 * person: lib/meta-high-intent.ts.
 *
 * The library page posts here once the 3rd post has been on screen:
 *   { vsl_session_id, depth, test_event_code? }
 * Who they are: the lead cookie when there is one (a booking email's
 * link), else the VSL session id, whose watch rows the Cal webhook tagged
 * with the booker's email. The id is random and only in their browser; at
 * worst a stolen one sends this event for its owner, and nothing about
 * anyone comes back.
 *
 * When the real event goes, their GHL contact is tagged 'high-intent lead'
 * (HIGH_INTENT_TAG; tagInGhl below). A test tags no one.
 *
 * Replies { done, sent, reason?, eventId? }. done = sent now or before:
 * the page stops asking. Otherwise reason says what is missing, and the
 * page asks again on a later visit.
 *
 * TESTING: open the library with ?test_event_code=<code from Events
 * Manager's Test events tab> and scroll to the 3rd post. The event is sent
 * whatever the other conditions (custom_data says which were met) and isn't
 * marked as sent. It shows in the Test events tab, but Meta does NOT drop
 * test events: they also land in Events Manager as real HighIntentLeads.
 * Which is how the first one, sent after the push, puts the event in the
 * custom-conversion menu; it is also why a test should be a one-off.
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`high-intent:${ip}`, 30, 10 * 60_000).allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: NO_STORE });
  }

  let body: Record<string, unknown> = {};
  try {
    const raw = await req.json();
    if (raw && typeof raw === 'object') body = raw as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Bad JSON.' }, { status: 400, headers: NO_STORE });
  }
  const sid = typeof body.vsl_session_id === 'string' && VSL_SESSION_RE.test(body.vsl_session_id) ? body.vsl_session_id : '';
  const depth = typeof body.depth === 'number' && Number.isInteger(body.depth) && body.depth >= 0 ? Math.min(body.depth, 1000) : 0;
  const testCode =
    typeof body.test_event_code === 'string' && /^[A-Za-z0-9]{1,40}$/.test(body.test_event_code) ? body.test_event_code : '';
  const reply = (r: { done: boolean; sent: boolean; reason?: string; eventId?: string; test?: boolean }) =>
    NextResponse.json(r, { headers: NO_STORE });

  if (!testCode && depth < HIGH_INTENT_LIBRARY_POST) return reply({ done: false, sent: false, reason: 'not far enough in the library' });

  const db = getDb();
  if (!db) return NextResponse.json({ error: 'No database.' }, { status: 503, headers: NO_STORE });

  try {
    // Who: the lead cookie, else the email the booking wrote onto this
    // browser's watch rows.
    let lead: typeof leads.$inferSelect | null = null;
    const cookieLead = await readDemoLead();
    if (cookieLead) {
      [lead = null] = await db.select().from(leads).where(eq(leads.id, cookieLead)).limit(1);
    }
    if (!lead && sid) {
      const [tagged] = await db
        .select({ email: vslTracking.email })
        .from(vslTracking)
        .where(and(eq(vslTracking.sessionId, sid), isNotNull(vslTracking.email)))
        .orderBy(desc(vslTracking.createdAt))
        .limit(1);
      if (tagged?.email) {
        [lead = null] = await db
          .select()
          .from(leads)
          .where(sql`lower(${leads.email}) = ${tagged.email.toLowerCase()}`)
          .limit(1);
      }
    }
    const email = lead?.email?.trim().toLowerCase() || '';
    if (!testCode && (!lead || !email)) return reply({ done: false, sent: false, reason: 'unknown visitor' });

    // The training: this browser's watch rows, and any row the booking tied
    // to their email (watched on another device). 'complete' is 100.
    const watchedBy = [
      ...(sid ? [eq(vslTracking.sessionId, sid)] : []),
      ...(email ? [eq(vslTracking.email, email)] : []),
    ];
    let trainingPct = 0;
    if (watchedBy.length) {
      const [row] = await db
        .select({
          pct: sql<number | null>`max(case when ${vslTracking.eventType} = 'complete' then 100 else coalesce(${vslTracking.milestone}, 0) end)`,
        })
        .from(vslTracking)
        .where(and(inArray(vslTracking.eventType, ['milestone', 'complete']), or(...watchedBy)));
      trainingPct = Number(row?.pct) || 0;
    }

    const booked = Boolean(lead?.bookedCallAt);
    const watched = trainingPct >= HIGH_INTENT_TRAINING_PCT;
    const reached = depth >= HIGH_INTENT_LIBRARY_POST;
    // Marcel, 2026-12-08: under $750K is never high intent, whatever else
    // they did. done, so the page stops asking.
    const revenueOk = !revenueBelowFloor(lead?.annualRevenue);

    if (!testCode) {
      if (!revenueOk) return reply({ done: true, sent: false, reason: 'revenue under $750K' });
      if (!booked) return reply({ done: false, sent: false, reason: 'not booked' });
      if (!watched) return reply({ done: false, sent: false, reason: `training under ${HIGH_INTENT_TRAINING_PCT}%` });
      const [already] = await db
        .select({ id: vslTracking.id })
        .from(vslTracking)
        .where(and(eq(vslTracking.eventType, HIGH_INTENT_MARKER), eq(vslTracking.email, email)))
        .limit(1);
      if (already) return reply({ done: true, sent: false, reason: 'already sent' });
    }

    const userAgent = req.headers.get('user-agent') || lead?.userAgent || undefined;
    // Fixed per lead, so Meta keeps one; a test's own, so it never stands in for the real one.
    const eventId = testCode || !lead ? `hil_test_${Date.now()}` : `hil_${lead.id}`;
    const event: CAPIEvent = {
      event_name: HIGH_INTENT_EVENT,
      event_time: Math.floor(Date.now() / 1000),
      event_id: eventId,
      action_source: 'website',
      event_source_url: `${SITE_URL}${AFTER_BOOKING_PATH}`,
      user_data: {
        em: email || undefined,
        ph: lead?.phone || undefined,
        fn: lead?.firstName || undefined,
        ln: lead?.lastName || undefined,
        // This browser's cookies first: they match the pixel's event.
        fbp: req.cookies.get('_fbp')?.value || lead?.fbp || undefined,
        fbc: req.cookies.get('_fbc')?.value || lead?.fbc || undefined,
        client_ip_address: ip !== 'unknown' ? ip : undefined,
        client_user_agent: userAgent,
      },
      custom_data: {
        content_name: 'Watched, booked and read the library',
        training_pct: trainingPct,
        library_post: depth,
        ...(lead ? { lead_id: lead.id } : {}),
        ...(testCode ? { test_conditions: { booked, watched, reached, revenue_ok: revenueOk } } : {}),
      },
    };

    const result = await sendCAPIEvent(event, { testEventCode: testCode || undefined });
    if (!result.success) {
      console.error('[Meta HighIntentLead] Meta refused the event:', result.error);
      return NextResponse.json({ done: false, sent: false, reason: 'meta refused' }, { status: 502, headers: NO_STORE });
    }
    if (testCode) return reply({ done: false, sent: true, eventId, test: true });

    await db.insert(vslTracking).values({
      sessionId: sid || `lead_${lead!.id}`,
      email,
      eventType: HIGH_INTENT_MARKER,
      completionPercentage: trainingPct,
      milestone: depth,
      userAgent: userAgent ?? null,
      ipAddress: ip,
    });
    console.log(`[Meta HighIntentLead] sent for lead ${lead!.id} (training ${trainingPct}%, library post ${depth})`);
    await tagInGhl(lead!, email);
    return reply({ done: true, sent: true, eventId });
  } catch (err) {
    console.error('[Meta HighIntentLead] failed:', err);
    return NextResponse.json({ error: 'Failed.' }, { status: 500, headers: NO_STORE });
  }
}

/**
 * Tags their GHL contact HIGH_INTENT_TAG (Marcel, 2026-12-10), once the
 * real event has gone to Meta; a test never tags anyone. The contact is the
 * one the booking sync stamped on the lead, else looked up by email (a
 * lookup: it creates and changes nothing in GHL). Best effort: the event is
 * already sent and marked, so a GHL failure is logged, not retried.
 */
async function tagInGhl(lead: typeof leads.$inferSelect, email: string): Promise<void> {
  if (!isGhlConfigured()) return;
  try {
    const contactId = lead.ghlContactId || (await findContactIdByEmail(email));
    if (!contactId) {
      console.error(`[Meta HighIntentLead] no GHL contact for lead ${lead.id}, so no "${HIGH_INTENT_TAG}" tag`);
      return;
    }
    const tagged = await addContactTags(contactId, [HIGH_INTENT_TAG]);
    if (!tagged.ok) console.error(`[Meta HighIntentLead] GHL tag failed for contact ${contactId}: ${tagged.error}`);
  } catch (err) {
    console.error('[Meta HighIntentLead] GHL tag failed:', err instanceof Error ? err.message : err);
  }
}
