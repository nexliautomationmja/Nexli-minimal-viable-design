// ---------------------------------------------------------------------------
// The educational library's activity, recorded for a known lead (Marcel,
// 2026-12-01: "when someone books, I get to see how they get through our
// educational library"). Server-only. The route is app/api/library/track;
// the browser side is components/library/use-library-sync.
//
// WHO IS RECORDED: only a visitor with the signed nexli_demo_lead cookie
// whose lead row exists. The booking emails' resume link sets that cookie
// (app/api/advisory-pricing/resume), as does going through the qualifier on
// this browser. Everyone else keeps the localStorage-only page.
//
// THE BROWSER SAYS ONLY WHICH POSTS IT HAS SEEN and which VSL it was sent
// from. Everything the portal reads is worked out here, from the library's
// own data: the checklist comes from the same libraryLayout the page draws,
// so the % Marcel sees is the % the prospect sees. Posts are merged across
// devices, and the merged list goes back to the page.
//
// EVENTS come from the difference between what was stored and what arrives:
//   opened             a visit, i.e. the first sync of a page load after 30
//                      quiet minutes; a reload mid-visit is not a new open
//   video_seen         a post with a video, once per post, with the post's
//                      topic; AND the price carousel once its last slide
//                      has shown (see PRICE_POST)
//   question_answered  a checklist question's essential post, once each
//   ready              the checklist complete (value 100), once
//   click              a link on the page: ref is where it goes
// Each carries the call-prep % at that moment, and they are stamped a
// millisecond apart so the portal lists them in order.
//
// NEVER TEST ROWS. Outside a production deploy, libraryWritesEnabled() is
// false and the sync is worked out and logged instead of written. Reads
// still run. LIBRARY_TRACKING_WRITES=1 forces writes (a Neon branch), =0
// stops them. WHICH DATABASE IS LIVE: the production DATABASE_URL in Vercel
// (the one the portal's production also uses), NOT .env.local's, which
// points at an older database (checked 2026-12-01). Schema changes go to the
// Vercel production URL: `vercel env pull --environment=production`.
// ---------------------------------------------------------------------------
import { and, eq, isNull } from 'drizzle-orm';
import { libraryLayout } from '@/components/library/order';
import { isVslAngle, type VslAngle } from './advisory-config';
import { getDb } from './db';
import { FEED_LEAD, POSTS, QUESTIONS, QUESTION_GROUPS, type LibraryPost } from './education-library';
import { findContactIdByEmail } from './ghl';
import { leads } from './leads-schema';
import { libraryEvents, libraryProgress, type LibraryEventType } from './library-schema';

/** A reload within this long of the last activity is the same visit, not a new open. */
const VISIT_GAP_MS = 30 * 60 * 1000;

export interface LibraryClick {
  /** Where the link goes: a path on this site, or an absolute URL. */
  ref: string;
  /** The link's text. */
  label: string;
}

export interface LibrarySyncInput {
  /** The first sync of a page load. */
  open: boolean;
  /** Every post this browser counts as seen. Unknown ids are dropped. */
  seen: string[];
  /** The VSL the page is ordered for, or null when it has none. */
  angle: VslAngle | null;
  clicks: LibraryClick[];
}

export interface StoredProgress {
  seenPosts: string[];
  angle: string | null;
  progress: number;
  firstOpenedAt: Date;
  lastSeenAt: Date;
}

export interface PlannedEvent {
  type: LibraryEventType;
  ref: string | null;
  label: string | null;
  topic: string | null;
  value: number;
  createdAt: Date;
}

export interface LibrarySyncPlan {
  row: {
    progress: number;
    answered: number;
    total: number;
    openQuestions: { id: string; title: string }[];
    seenPosts: string[];
    angle: VslAngle | null;
    firstOpenedAt: Date;
    lastSeenAt: Date;
    updatedAt: Date;
  };
  events: PlannedEvent[];
}

const POST_BY_ID = new Map(POSTS.map((p) => [p.id, p]));

function hasVideo(p: LibraryPost): boolean {
  return (p.media.kind === 'carousel' ? p.media.slides : [p.media]).some((s) => s.kind === 'video');
}

// THE PRICE IS A CAROUSEL, NOT A VIDEO. The portal reads topic 'price' on a
// video_seen event as "watched the price video": its price text, its green
// row. Marcel (2026-12-01): "If they went through all 5 slides, then that
// shows that they account for the pricing." The page marks a carousel seen
// only once its last slide has shown (PostCard, StoryViewer), and slides
// snap one at a time, so its seen post IS all 5 slides, and it is logged as
// the price video. 'price' is kept for it alone: Daniela's "Couldn't I just
// run the ads myself" reel sits in the price topic, and watching it is not
// seeing the price, so its event carries no topic.
export const PRICE_POST = 'the-price';

function eventTopic(p: LibraryPost): string | null {
  if (p.id === PRICE_POST) return 'price';
  return p.topic === 'price' ? null : p.topic;
}

function videoLabel(p: LibraryPost): string {
  if (p.id === PRICE_POST && p.media.kind === 'carousel') return `The price carousel, all ${p.media.slides.length} slides`;
  return postLabel(p);
}

/** A post's readable name: the first line of its caption (its hook), cut at a word. */
export function postLabel(p: LibraryPost): string {
  const line = p.caption.split('\n')[0].trim();
  if (line.length <= 120) return line;
  const cut = line.slice(0, 117);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : cut.length)}…`;
}

/** Whole %, and 100 only when every question is answered (never by rounding). */
function percent(done: number, total: number): number {
  if (total === 0) return 0;
  if (done >= total) return 100;
  return Math.min(99, Math.round((done / total) * 100));
}

/**
 * What one sync writes: the lead's progress row and the events since the
 * stored state. Pure, so it can be checked without a database.
 */
export function planLibrarySync(prev: StoredProgress | null, input: LibrarySyncInput, now: Date): LibrarySyncPlan {
  const prevSeen = (prev?.seenPosts ?? []).filter((id) => POST_BY_ID.has(id));
  const seen = new Set(prevSeen);
  const fresh: string[] = [];
  for (const id of input.seen) {
    if (POST_BY_ID.has(id) && !seen.has(id)) {
      seen.add(id);
      fresh.push(id);
    }
  }

  // The page's angle wins; a device without one keeps the stored one.
  const angle: VslAngle | null = input.angle ?? (isVslAngle(prev?.angle) ? prev.angle : null);
  const { checklist } = libraryLayout(angle, QUESTION_GROUPS, QUESTIONS, POSTS, FEED_LEAD);
  const total = checklist.length;

  const running = new Set(prevSeen);
  let done = checklist.filter((i) => running.has(i.essential)).length;
  const events: PlannedEvent[] = [];
  let t = now.getTime();
  const stamp = () => new Date(t++);

  if (input.open && (!prev || now.getTime() - prev.lastSeenAt.getTime() > VISIT_GAP_MS)) {
    events.push({ type: 'opened', ref: null, label: null, topic: null, value: percent(done, total), createdAt: stamp() });
  }

  for (const id of fresh) {
    const post = POST_BY_ID.get(id)!;
    running.add(id);
    const ticked = checklist.filter((i) => i.essential === id);
    done += ticked.length;
    const value = percent(done, total);
    if (hasVideo(post) || id === PRICE_POST) {
      events.push({ type: 'video_seen', ref: id, label: videoLabel(post), topic: eventTopic(post), value, createdAt: stamp() });
    }
    for (const i of ticked) {
      events.push({ type: 'question_answered', ref: i.question.id, label: i.question.text, topic: eventTopic(post), value, createdAt: stamp() });
    }
  }

  const progress = percent(done, total);
  if (progress === 100 && (prev?.progress ?? 0) < 100) {
    events.push({ type: 'ready', ref: null, label: null, topic: null, value: 100, createdAt: stamp() });
  }

  for (const c of input.clicks) {
    events.push({ type: 'click', ref: c.ref, label: c.label, topic: null, value: progress, createdAt: stamp() });
  }

  return {
    row: {
      progress,
      answered: done,
      total,
      openQuestions: checklist.filter((i) => !running.has(i.essential)).map((i) => ({ id: i.question.id, title: i.question.text })),
      seenPosts: [...running],
      angle,
      firstOpenedAt: prev?.firstOpenedAt ?? now,
      lastSeenAt: now,
      updatedAt: now,
    },
    events,
  };
}

/** True on a production deploy only, unless LIBRARY_TRACKING_WRITES says otherwise. */
export function libraryWritesEnabled(): boolean {
  const flag = process.env.LIBRARY_TRACKING_WRITES;
  if (flag === '1') return true;
  if (flag === '0') return false;
  return process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV !== 'preview';
}

/** Postgres "undefined table" (42P01), however the driver wraps it. */
function isMissingTable(err: unknown): boolean {
  const e = err as { code?: string; message?: string; cause?: { code?: string; message?: string } } | null;
  const code = e?.code ?? e?.cause?.code;
  return code === '42P01' || /relation "[^"]+" does not exist/i.test(`${e?.message ?? ''} ${e?.cause?.message ?? ''}`);
}

export type LibrarySyncResult =
  | { tracked: false }
  | {
      tracked: true;
      /** Every post seen, on any device: the page merges these into its own. */
      seen: string[];
      angle: VslAngle | null;
      progress: number;
      /** The lead row has no GHL contact id yet: look it up once the response is sent. */
      needsContactId: boolean;
    };

/**
 * Record one sync for a lead. { tracked: false } when there is no database,
 * no such lead, or no tables yet; the page then stays localStorage-only.
 */
export async function recordLibrarySync(leadId: string, input: LibrarySyncInput): Promise<LibrarySyncResult> {
  const db = getDb();
  if (!db) return { tracked: false };

  const [lead] = await db
    .select({ id: leads.id, email: leads.email, ghlContactId: leads.ghlContactId })
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);
  if (!lead) return { tracked: false };

  const writes = libraryWritesEnabled();
  let prev: StoredProgress | null = null;
  try {
    const [row] = await db.select().from(libraryProgress).where(eq(libraryProgress.leadId, leadId)).limit(1);
    if (row) {
      prev = {
        seenPosts: Array.isArray(row.seenPosts) ? row.seenPosts.filter((x): x is string => typeof x === 'string') : [],
        angle: row.angle,
        progress: row.progress,
        firstOpenedAt: row.firstOpenedAt,
        lastSeenAt: row.lastSeenAt,
      };
    }
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    if (writes) {
      console.error('[Library] library_progress does not exist: run scripts/create-library-tables.sql');
      return { tracked: false };
    }
  }

  const plan = planLibrarySync(prev, input, new Date());
  const result: LibrarySyncResult = {
    tracked: true,
    seen: plan.row.seenPosts,
    angle: plan.row.angle,
    progress: plan.row.progress,
    needsContactId: input.open && !lead.ghlContactId && Boolean(lead.email),
  };

  if (!writes) {
    console.info(
      `[Library] dry run, nothing written (writes are off outside production) for lead ${leadId}: ` +
        `${plan.row.progress}% (${plan.row.answered}/${plan.row.total}), ${plan.row.seenPosts.length} posts seen, ` +
        `events: ${plan.events.map((e) => `${e.type}${e.ref ? `:${e.ref}` : ''}@${e.value}`).join(', ') || 'none'}`,
    );
    return result;
  }

  const { firstOpenedAt: _keep, ...update } = plan.row;
  void _keep;
  const upsert = db
    .insert(libraryProgress)
    .values({ leadId, ...plan.row })
    .onConflictDoUpdate({ target: libraryProgress.leadId, set: update });
  if (plan.events.length) {
    // One transaction: the row and its events land together or not at all.
    // DO NOTHING: the unique indexes drop a video, question or 100% that a
    // second tab already logged.
    await db.batch([upsert, db.insert(libraryEvents).values(plan.events.map((e) => ({ leadId, ...e }))).onConflictDoNothing()]);
  } else {
    await upsert;
  }
  return result;
}

/**
 * Fill in leads.ghl_contact_id from GHL by email (a lookup; it creates and
 * changes nothing in GHL), for a lead the booking sync never stamped. The
 * portal matches library activity to Pipeline leads by that id first.
 */
export async function backfillGhlContactId(leadId: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    const [lead] = await db.select({ email: leads.email, ghlContactId: leads.ghlContactId }).from(leads).where(eq(leads.id, leadId)).limit(1);
    if (!lead?.email || lead.ghlContactId) return;
    const contactId = await findContactIdByEmail(lead.email);
    if (!contactId) return;
    if (!libraryWritesEnabled()) {
      console.info(`[Library] dry run: would set ghl_contact_id on lead ${leadId}`);
      return;
    }
    await db
      .update(leads)
      .set({ ghlContactId: contactId })
      .where(and(eq(leads.id, leadId), isNull(leads.ghlContactId)));
  } catch (err) {
    console.error('[Library] ghl_contact_id backfill failed:', err instanceof Error ? err.message : err);
  }
}
