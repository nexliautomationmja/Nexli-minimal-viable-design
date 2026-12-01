// ---------------------------------------------------------------------------
// The library's order for one prospect: which questions come first, which
// posts sit under each, and what goes on their call-prep checklist. Pure
// functions over the page's props; LibraryFeed draws the result.
//
// FOR A PROSPECT OF ONE VSL (agency, acquisition or better-clients):
//   Start here → their VSL's questions → the questions every buyer has →
//   the other VSLs' questions → everything else, in topic order.
// FOR THE SYSTEMS VSL, OR NO ANGLE: Start here → every buyer's questions →
//   all three VSLs' questions → everything else.
//
// A question no post answers is skipped. Every post appears once, under the
// first question in this order that claims it; a question whose posts were
// all shown higher up gets no header of its own.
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

export type FeedSection =
  | { kind: 'start'; posts: LibraryPost[] }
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

  const start = posts.filter((p) => p.topic === 'start');
  start.forEach((p) => shown.add(p.id));
  sections.push({ kind: 'start', posts: start });

  for (const { group, role } of order) {
    const feedQuestions: FeedQuestion[] = [];
    for (const q of questions) {
      if (q.group !== group.id) continue;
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
