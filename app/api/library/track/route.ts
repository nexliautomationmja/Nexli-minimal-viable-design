// ---------------------------------------------------------------------------
// POST /api/library/track: the educational library's activity, for a known
// lead. The page (components/library/use-library-sync) posts which posts
// this browser has seen, its VSL and any link clicks; lib/library-tracking
// works out the progress row and the events and writes them.
//
// A visitor without the signed lead cookie gets { tracked: false } at once,
// with no database call, and the page stops posting for that visit. The
// cookie is SameSite=Lax, so another site can't post as the lead.
// ---------------------------------------------------------------------------
import { after, NextRequest, NextResponse } from 'next/server';
import { isVslAngle } from '@/lib/advisory-config';
import { readDemoLead } from '@/lib/demo-session';
import { backfillGhlContactId, recordLibrarySync, type LibraryClick, type LibrarySyncInput } from '@/lib/library-tracking';
import { checkRateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };
const MAX_SEEN = 400;
const MAX_CLICKS = 10;

function parseClick(raw: unknown): LibraryClick | null {
  if (!raw || typeof raw !== 'object') return null;
  const { ref, label } = raw as Record<string, unknown>;
  if (typeof ref !== 'string' || !/^(\/(?!\/)|https?:\/\/)\S{0,300}$/.test(ref)) return null;
  const text = typeof label === 'string' ? label.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
  return { ref, label: text || ref };
}

function parseInput(body: unknown): LibrarySyncInput | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const seen = Array.isArray(b.seen)
    ? [...new Set(b.seen.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 80))].slice(0, MAX_SEEN)
    : [];
  const clicks = Array.isArray(b.clicks)
    ? b.clicks.slice(0, MAX_CLICKS).map(parseClick).filter((c): c is LibraryClick => c !== null)
    : [];
  return {
    open: b.open === true,
    seen,
    angle: typeof b.angle === 'string' && isVslAngle(b.angle) ? b.angle : null,
    clicks,
  };
}

export async function POST(req: NextRequest) {
  const leadId = await readDemoLead();
  if (!leadId) return NextResponse.json({ tracked: false }, { headers: NO_STORE });

  // A page posts a few times a minute at most; this only stops a runaway.
  if (!checkRateLimit(`library:${leadId}`, 120, 10 * 60_000).allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: NO_STORE });
  }

  let input: LibrarySyncInput | null = null;
  try {
    input = parseInput(await req.json());
  } catch {
    /* not JSON */
  }
  if (!input) return NextResponse.json({ error: 'Bad request' }, { status: 400, headers: NO_STORE });

  try {
    const result = await recordLibrarySync(leadId, input);
    if (!result.tracked) return NextResponse.json({ tracked: false }, { headers: NO_STORE });
    // GHL's lookup is slow and the page doesn't need it: after the response.
    if (result.needsContactId) after(() => backfillGhlContactId(leadId));
    return NextResponse.json(
      { tracked: true, seen: result.seen, angle: result.angle, progress: result.progress },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error('[Library] sync failed:', err instanceof Error ? err.message : err);
    return NextResponse.json({ error: 'Not recorded' }, { status: 500, headers: NO_STORE });
  }
}
