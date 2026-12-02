// ---------------------------------------------------------------------------
// /library?t=…: the short link to a prospect's library (lib/library-link).
// Every booking's resume_url and every Save text use it since 2026-12-02.
//
// It signs them in (the lead cookie: the library records what a known lead
// watches, for the portal), then sends them on to /educational-library with
// what the old long link carried in its `to`: their first name (looked up
// now, so it's current), their VSL's questions and the ROAS card. Plus, from
// this link's own query: ?s= progress (Save) and &play=<post> (the
// objection emails append it to {{contact.resume_url}}).
//
// A bad or expired token still lands on the library, which is ungated: they
// see everything, just anonymously and without their name.
//
// The token never travels onward, so it stays out of browser history and
// Referer headers. The old long link (/api/advisory-pricing/resume) keeps
// working for the links already out.
// ---------------------------------------------------------------------------
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { leads } from '@/lib/leads-schema';
import { DEMO_COOKIE, createDemoToken, demoCookieOptions } from '@/lib/demo-session';
import { readLibraryToken } from '@/lib/library-link';
import { LIBRARY_PATH } from '@/lib/demo-config';
import { ANGLE_PARAM, ROAS_BONUS_PARAM } from '@/lib/advisory-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PLAY_RE = /^[a-z0-9-]{1,60}$/;
const SEEN_RE = /^[0-9a-z]{3,600}$/;

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const link = await readLibraryToken(q.get('t'));
  const dest = new URLSearchParams();

  if (link) {
    try {
      const db = getDb();
      const [lead] = db
        ? await db.select({ firstName: leads.firstName }).from(leads).where(eq(leads.id, link.leadId)).limit(1)
        : [];
      if (lead?.firstName) dest.set('name', lead.firstName);
    } catch (err) {
      // The name is a nicety; the link still works without it.
      console.error('[Library link] name lookup failed:', err instanceof Error ? err.message : err);
    }
    if (link.angle) dest.set(ANGLE_PARAM, link.angle);
    if (link.roas) dest.set(ROAS_BONUS_PARAM, '1');
  }
  const seen = q.get('s');
  if (seen && SEEN_RE.test(seen)) dest.set('s', seen);
  const play = q.get('play');
  if (play && PLAY_RE.test(play)) dest.set('play', play);

  const qs = dest.toString();
  const res = NextResponse.redirect(new URL(`${LIBRARY_PATH}${qs ? `?${qs}` : ''}`, req.url));
  if (link) res.cookies.set(DEMO_COOKIE, await createDemoToken(link.leadId), demoCookieOptions());
  return res;
}
