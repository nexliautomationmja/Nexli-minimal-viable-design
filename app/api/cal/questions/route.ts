// ---------------------------------------------------------------------------
// The VSL booking form's questions, as Cal has them, for the step-by-step
// questions in front of Cal's form (components/funnel/BookingSteps; Marcel,
// 2026-12-12: "the questions on mobile to answer feel overwhelming ... I like
// the step process better").
//
// Read from Cal's public event-types endpoint (no key), so the steps ask
// what the form asks: the role and revenue answers word for word (a prefill
// that doesn't match an option is dropped by Cal without a word), and the
// website and main-bottleneck questions only while they are on the form. Cached
// ten minutes. If Cal can't be read, ok: false and the steps use the answers
// as they were on 2026-12-12 (FALLBACK in BookingSteps).
// ---------------------------------------------------------------------------
import { NextResponse } from 'next/server';
import { VSL_CAL_LINK } from '@/lib/demo-config';

export const runtime = 'nodejs';

interface BookingField {
  slug?: unknown;
  type?: unknown;
  required?: unknown;
  hidden?: unknown;
  options?: unknown;
}

const strings = (v: unknown): string[] | null =>
  Array.isArray(v) && v.length && v.every((x) => typeof x === 'string' && x.trim()) ? (v as string[]) : null;

export async function GET() {
  const [username, eventSlug] = VSL_CAL_LINK.split('/');
  try {
    const res = await fetch(
      `https://api.cal.com/v2/event-types?${new URLSearchParams({ username, eventSlug })}`,
      { headers: { 'cal-api-version': '2024-06-14' }, next: { revalidate: 600 }, signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) return NextResponse.json({ ok: false }, { status: 502 });
    const json = (await res.json()) as { data?: unknown };
    const et = (Array.isArray(json?.data) ? json.data[0] : json?.data) as { bookingFields?: BookingField[] } | undefined;
    const fields = Array.isArray(et?.bookingFields) ? et.bookingFields : [];
    const field = (slug: string) => fields.find((f) => f?.slug === slug && f?.hidden !== true);
    return NextResponse.json({
      ok: true,
      role: strings(field('decision-maker')?.options),
      revenue: strings(field('annual-revenue')?.options),
      website: field('Website-URL') ? { required: field('Website-URL')?.required === true } : null,
      bottleneck: field('main-bottleneck') ? { required: field('main-bottleneck')?.required === true } : null,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
