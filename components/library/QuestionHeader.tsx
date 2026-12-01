// ---------------------------------------------------------------------------
// The headers that put the prospect's questions into the feed: one over each
// group (their VSL's questions, every buyer's, the other VSLs'), and one over
// each question, above the posts that answer it. Compact on purpose: the
// feed should still read as a feed, with the questions as its signposts.
//
// Spans and divs, no <p> or <h*>: globals.css colours those over text-*.
// ---------------------------------------------------------------------------
import { Check, MessageCircleQuestion, Play } from 'lucide-react';
import type { LibraryQuestion, QuestionGroup } from '@/lib/education-library';
import type { GroupRole } from './order';

export const ROLE_LABEL: Record<GroupRole, string> = {
  own: 'Your questions',
  shared: 'Before you decide',
  other: 'Also asked',
};

export function SectionHeader({ kicker, title, sub, meta }: { kicker: string; title?: string; sub?: string; meta?: string }) {
  return (
    <div className="px-4 pb-1 pt-12 sm:px-1">
      {/* The kicker runs into a hairline, so each group reads as a new chapter of the feed. */}
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-[12px] font-black uppercase tracking-[0.18em] text-cyan-300">{kicker}</span>
        <span className="h-px flex-1 bg-gradient-to-r from-cyan-300/35 to-transparent" aria-hidden="true" />
      </div>
      {title && <span className="mt-2 block text-[21px] font-black leading-[1.15] tracking-tight text-white">{title}</span>}
      {sub && <span className="mt-1.5 block text-[13px] leading-snug text-white/50">{sub}</span>}
      {meta && (
        <span className="mt-2.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[12px] font-semibold tabular-nums text-white/70">
          <Play className="h-3 w-3 fill-cyan-300 text-cyan-300" aria-hidden="true" />
          {meta}
        </span>
      )}
    </div>
  );
}

export function GroupHeader({ group, role, meta }: { group: QuestionGroup; role: GroupRole; meta?: string }) {
  return <SectionHeader kicker={ROLE_LABEL[role]} title={group.decision} sub={group.who} meta={meta} />;
}

export function QuestionHeader({
  question,
  number,
  count,
  done,
  continued = false,
}: {
  question: LibraryQuestion;
  /** Its place in its group; null at the top of the feed, where it has no group. */
  number: number | null;
  count: number;
  done: boolean;
  /** Its essential answer is at the top of the feed; these are its other posts. */
  continued?: boolean;
}) {
  const sub = continued
    ? `More on this question, in ${count === 1 ? 'the next post' : `the next ${count} posts`}`
    : done
      ? 'Answered'
      : `Answered in ${count === 1 ? 'the next post' : `the next ${count} posts`}`;
  return (
    // The anchor the checklist scrolls to. A "more on this" header has
    // none: its question's anchor is its header at the top of the feed.
    <div id={continued ? undefined : `q-${question.id}`} className="flex scroll-mt-20 items-start gap-3 px-4 pb-3 pt-7 sm:px-1">
      {/* 26px badge on a 22px first line: centred on it, not on the block. */}
      <span
        className={`-mt-px flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[12.5px] font-black tabular-nums ${
          done ? 'bg-emerald-400 text-[#04130d]' : 'bg-gradient-to-br from-[#2563eb] to-[#06b6d4] text-white'
        }`}
        aria-hidden="true"
      >
        {done ? <Check className="h-4 w-4" strokeWidth={3} /> : number ?? <MessageCircleQuestion className="h-[15px] w-[15px]" strokeWidth={2.5} />}
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block text-[16px] font-bold leading-[22px] text-white">“{question.text}”</span>
        <span className="mt-1 block text-[12.5px] text-white/45">{sub}</span>
      </span>
    </div>
  );
}
