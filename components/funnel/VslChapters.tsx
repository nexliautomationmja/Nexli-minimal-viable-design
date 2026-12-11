'use client';

// ---------------------------------------------------------------------------
// The "Chapters" bar under a VSL (Marcel, 2026-11-30): YouTube's chapter
// list. Collapsed, it is one row: how many chapters before the video
// starts, then the chapter playing. Open, it lists every chapter with its
// time; tapping one jumps the video there and plays.
//
// The player also gets the chapters on its timeline (HeroSection in
// VslFunnel calls Mux's addChapters), but on a phone those names only show
// while someone drags the bar. This list is what makes them tappable.
//
// PHONES AND TABLETS ONLY (lg:hidden). On a laptop the timeline already
// does it the YouTube way, segments with the name on hover, and the bar's
// height pushed the /agency book button below the first screen at 1440x800.
//
// The chapters live in VSL_CHAPTERS in lib/advisory-config, keyed by
// playback id. Spans and divs, not p or h*: globals.css colours those over
// text-* classes.
// ---------------------------------------------------------------------------
import { useId, useState } from 'react';
import { ChevronDown, ListVideo, Play } from 'lucide-react';
import type { VslChapter } from '@/lib/advisory-config';

interface Props {
  chapters: VslChapter[];
  /** The chapter playing, or null before the video has been played. */
  current: number | null;
  onPick: (index: number) => void;
}

export default function VslChapters({ chapters, current, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const playing = current !== null ? chapters[current] : null;

  return (
    <div className="mt-3 text-left lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[var(--glass-border)] bg-white/[0.03] px-3.5 py-2.5 transition-colors hover:bg-white/[0.06] sm:px-4"
      >
        <ListVideo size={18} className="shrink-0 text-blue-400" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-white/55 sm:text-xs">
            {playing ? `Chapter ${current! + 1} of ${chapters.length}` : `${chapters.length} chapters`}
          </span>
          <span className="truncate text-sm font-semibold text-white/90">
            {playing ? playing.title : 'Jump to any part of the video'}
          </span>
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 text-white/50 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ol
          id={listId}
          className="mt-2 overflow-hidden rounded-xl border border-[var(--glass-border)] bg-white/[0.02]"
        >
          {chapters.map((c, i) => {
            const active = i === current;
            return (
              <li key={c.at} className={i > 0 ? 'border-t border-white/[0.06]' : undefined}>
                <button
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => {
                    setOpen(false);
                    onPick(i);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-colors sm:px-4 ${
                    active ? 'bg-blue-500/[0.12]' : 'hover:bg-white/[0.05]'
                  }`}
                >
                  <span
                    className={`w-11 shrink-0 rounded-md px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums ${
                      active ? 'bg-blue-600 text-white' : 'bg-white/[0.06] text-blue-300'
                    }`}
                  >
                    {c.at}
                  </span>
                  <span className={`min-w-0 flex-1 text-sm ${active ? 'font-semibold text-white' : 'text-white/80'}`}>
                    {c.title}
                  </span>
                  {active ? (
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-blue-300">Playing</span>
                  ) : (
                    <Play size={14} className="shrink-0 text-white/30" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
