// ---------------------------------------------------------------------------
// The library's order for one prospect: which questions come first, which
// posts sit under each, and what goes on their call-prep checklist. Pure
// functions over the page's props; LibraryFeed draws the result.
//
// EVERYONE starts on FEED_LEAD (Marcel, 2026-12-01): the welcome, the
// ad-spend scenarios (second since 2026-12-06), the price, the system
// carousel (What you get), the ads carousel (four AI avatars' ads, then
// Jasmine's),
// "Cold ads don't work unless you do this", Daniela on the AI avatars, the
// avatar carousel. A question whose essential answer is in
// the lead heads the run of lead posts that answer it, so the prospect sees
// which question they're on; it isn't asked again further down.
// THEN, FOR A PROSPECT OF ONE VSL (agency, acquisition or better-clients):
//   their VSL's questions → the questions every buyer has → the other VSLs'
//   questions → everything else, in topic order.
// FOR THE SYSTEMS VSL, OR NO ANGLE: every buyer's questions → all three
//   VSLs' questions → everything else.
//
// A question no post answers is skipped. Every post appears once, under the
// first question in this order that claims it; a question whose posts were
// all shown higher up gets no header of its own. A question asked in the
// lead isn't repeated (Marcel, 2026-12-01: "not too many questions and
// repetitive"): its other posts go to whichever later question claims them,
// or to the end.
// ---------------------------------------------------------------------------
import type { LibraryPost, LibraryQuestion, QuestionGroup } from '@/lib/education-library';

/** Where a group sits for this reader: their own, every buyer's, or another VSL's. */
export type GroupRole = 'own' | 'shared' | 'other';

export interface FeedQuestion {
  question: LibraryQuestion;
  /** 1-based, among the questions of its group that show. */
  number: number;
  posts: LibraryPost[];
}

/** A run of lead posts, under the question they answer (or none, like the welcome). */
export interface LeadBlock {
  question: LibraryQuestion | null;
  posts: LibraryPost[];
}

export type FeedSection =
  | { kind: 'start'; blocks: LeadBlock[] }
  | { kind: 'group'; role: GroupRole; group: QuestionGroup; questions: FeedQuestion[] }
  | { kind: 'rest'; posts: LibraryPost[] };

export interface ChecklistItem {
  question: LibraryQuestion;
  group: QuestionGroup;
  /** The post whose being seen ticks the question. */
  essential: string;
  /** The element to scroll to: the question's header, or its first post when it has none. */
  anchor: string;
}

export function libraryLayout(
  angle: string | null,
  groups: QuestionGroup[],
  questions: LibraryQuestion[],
  posts: LibraryPost[],
  lead: string[],
): { sections: FeedSection[]; checklist: ChecklistItem[] } {
  const byId = new Map(posts.map((p) => [p.id, p]));
  const shared = groups.find((g) => g.id === 'shared');
  const own = groups.find((g) => g.id !== 'shared' && g.id === angle) ?? null;
  const others = groups.filter((g) => g.id !== 'shared' && g !== own);
  const order: { group: QuestionGroup; role: GroupRole }[] = [
    ...(own ? [{ group: own, role: 'own' as const }] : []),
    ...(shared ? [{ group: shared, role: 'shared' as const }] : []),
    ...others.map((group) => ({ group, role: 'other' as const })),
  ];

  const shown = new Set<string>();
  const headed = new Set<string>();
  const sections: FeedSection[] = [];

  // The lead, then any other Start here post. A lead post's question is the
  // one it is the essential (first) answer to.
  const start = [
    ...lead.map((id) => byId.get(id)).filter((p): p is LibraryPost => !!p),
    ...posts.filter((p) => p.topic === 'start' && !lead.includes(p.id)),
  ];
  start.forEach((p) => shown.add(p.id));
  const essentialOf = (q: LibraryQuestion) => q.answers.find((id) => byId.has(id));
  // Which question each lead post sits under: the first question whose
  // essential answer is in the lead and which lists the post.
  const owner = new Map<string, LibraryQuestion>();
  const asked = new Set<string>();
  for (const q of questions) {
    const e = essentialOf(q);
    if (!e || !shown.has(e) || owner.has(e)) continue;
    asked.add(q.id);
    headed.add(q.id);
    for (const id of q.answers) if (shown.has(id) && !owner.has(id)) owner.set(id, q);
  }
  // Consecutive posts under one question share one header; a question's
  // header never shows twice.
  const blocks: LeadBlock[] = [];
  const opened = new Set<string>();
  for (const p of start) {
    const q = owner.get(p.id) ?? null;
    const last = blocks[blocks.length - 1];
    if (q && last?.question?.id === q.id) last.posts.push(p);
    else {
      const head = q && !opened.has(q.id) ? q : null;
      if (head) opened.add(head.id);
      blocks.push({ question: head, posts: [p] });
    }
  }
  sections.push({ kind: 'start', blocks });

  for (const { group, role } of order) {
    const feedQuestions: FeedQuestion[] = [];
    for (const q of questions) {
      if (q.group !== group.id || asked.has(q.id)) continue;
      const fresh = q.answers.filter((id) => byId.has(id) && !shown.has(id)).map((id) => byId.get(id)!);
      if (!fresh.length) continue;
      fresh.forEach((p) => shown.add(p.id));
      headed.add(q.id);
      feedQuestions.push({ question: q, number: feedQuestions.length + 1, posts: fresh });
    }
    if (feedQuestions.length) sections.push({ kind: 'group', role, group, questions: feedQuestions });
  }

  const rest = posts.filter((p) => !shown.has(p.id));
  if (rest.length) sections.push({ kind: 'rest', posts: rest });

  // Their own VSL's questions and every buyer's; with no VSL of their own,
  // every buyer's and then all three VSLs'. Only questions with an answer.
  const onList = own ? [own, ...(shared ? [shared] : [])] : order.map((o) => o.group);
  const checklist: ChecklistItem[] = [];
  for (const group of onList) {
    for (const q of questions) {
      if (q.group !== group.id) continue;
      const essential = q.answers.find((id) => byId.has(id));
      if (!essential) continue;
      checklist.push({ question: q, group, essential, anchor: headed.has(q.id) ? `q-${q.id}` : `p-${essential}` });
    }
  }

  return { sections, checklist };
}
