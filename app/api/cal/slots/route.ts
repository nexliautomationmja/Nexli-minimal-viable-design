// ---------------------------------------------------------------------------
// The VSL calendar's open times, for the quick picker in front of Cal's form
// (components/funnel/QuickSlotPicker; Marcel, 2026-12-12: on a phone, Cal's
// month view meant scrolling up and down to find a time, "Is there way we
// can do a wrapper of the embed or something and it still work?").
//
// Read-only. Cal's public v2 slots endpoint needs no key for a public event
// type; this route only narrows it to the VSL event (VSL_CAL_LINK), the
// visitor's time zone and the next 60 days, and caches it for a minute.
// Booking still happens in Cal's own form, so nothing about how a booking
// is recorded changes (Cal's signed webhook, app/api/cal/booking).
//
// Anything wrong (Cal down, a renamed event, no times) answers ok: false,
// and the picker falls back to Cal's full calendar.
// ---------------------------------------------------------------------------
import { NextRequest, NextResponse } from 'next/server';
import { VSL_CAL_LINK } from '@/lib/demo-config';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

/**
 * How far ahead to look, and how many days with times to offer. Every day
 * Marcel has open in the window becomes a chip, and only those (Marcel,
 * 2026-12-12: "Only show the days I have available"): no month grid with
 * the closed days in it.
 */
const DAYS_AHEAD = 60;
const MAX_DAYS = 14;
const DEFAULT_TZ = 'America/New_York';

function validTimeZone(tz: string | null): string {
  if (!tz || tz.length > 64) return DEFAULT_TZ;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TZ;
  }
}

export async function GET(req: NextRequest) {
  const limit = checkRateLimit(`cal-slots:${getClientIp(req)}`, 60, 5 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ ok: false }, { status: 429 });

  const timeZone = validTimeZone(req.nextUrl.searchParams.get('tz'));
  const [username, eventTypeSlug] = VSL_CAL_LINK.split('/');
  if (!username || !eventTypeSlug) return NextResponse.json({ ok: false }, { status: 500 });

  const now = new Date();
  const ymd = (d: Date) => d.toISOString().slice(0, 10);
  const url = `https://api.cal.com/v2/slots?${new URLSearchParams({
    eventTypeSlug,
    username,
    start: ymd(now),
    end: ymd(new Date(now.getTime() + DAYS_AHEAD * 86_400_000)),
    timeZone,
  })}`;

  try {
    const res = await fetch(url, {
      headers: { 'cal-api-version': '2024-09-04' },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return NextResponse.json({ ok: false }, { status: 502 });
    const json = (await res.json()) as { data?: Record<string, Array<{ start?: unknown }>> };
    const data = json?.data && typeof json.data === 'object' ? json.data : {};
    const days = Object.keys(data)
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .map((date) => ({
        date,
        // Cal answers in the visitor's zone ("...T10:00:00.000-05:00"); its
        // form takes the same instant as UTC ISO, as its own calendar does.
        slots: (Array.isArray(data[date]) ? data[date] : [])
          .map((s) => (typeof s?.start === 'string' ? new Date(s.start) : null))
          .filter((d): d is Date => !!d && !Number.isNaN(d.getTime()) && d.getTime() > now.getTime())
          .map((d) => d.toISOString()),
      }))
      .filter((d) => d.slots.length > 0)
      .slice(0, MAX_DAYS);
    return NextResponse.json({ ok: true, timeZone, days }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
