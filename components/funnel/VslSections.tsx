'use client';

// ---------------------------------------------------------------------------
// The sections of a LOCKED VSL (Marcel, 2026-12-07): "I still want the VSL
// to show the sections of the VSL as well, just not having the ability to
// skip through the video."
//
// VslChapters' read-only sibling. That one is a jump list; this one only
// tells. It shows how the training is laid out, which section is playing,
// how far along it is and what is still to come. Nothing in it is a button
// that moves the video: rows are plain list items, and the only control
// opens and closes the list on a phone.
//
// Two layouts, chosen by HeroSection in VslFunnel:
//   bar    under the video: one row ("Section 4 of 13", the title) over a
//          strip of 13 segments, and it opens into the full list. Phones,
//          tablets, and any laptop too narrow for the panel.
//   panel  beside the video, as tall as it, with the list always open and
//          scrolled to the section playing. Laptops with room at the side,
//          so it costs no height and the Book button keeps its place.
//
// It reads the player by polling twice a second rather than listening for
// events: the ref is Mux's element, and a poll survives it being swapped or
// arriving late. State changes once a second at most, so the hero does not
// re-render with it.
//
// NO LENGTH ANYWHERE (Marcel, 2026-12-11: "Do not show the length of the
// video"). No minutes in the header and no start times on the rows, which
// would add up to it; rows are numbered instead. The strip still shows how
// far along the viewer is, in proportion, without a number.
//
// Spans, not p or h*: globals.css colours those over text-* classes.
// ---------------------------------------------------------------------------
import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { Check, ChevronDown, ListVideo } from 'lucide-react';
import { chapterSeconds, type VslChapter } from '@/lib/advisory-config';

interface Props {
  chapters: VslChapter[];
  /** MuxPlayer's ref: read for currentTime, duration and paused. */
  mediaRef: RefObject<any>;
  /** The video's length in seconds, until the player reports it. */
  fallbackDuration: number;
  layout: 'bar' | 'panel';
  /** Extra classes on the bar's wrapper (VslFunnel hides it on laptops that have the panel). */
  className?: string;
}

interface Playback {
  /** Whole seconds into the video. */
  t: number;
  /** Played at all: until then nothing is marked as playing. */
  started: boolean;
  duration: number;
}

export default function VslSections({ chapters, mediaRef, fallbackDuration, layout, className = '' }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const [pb, setPb] = useState<Playback>({ t: 0, started: false, duration: fallbackDuration });

  useEffect(() => {
    const read = () => {
      const el = mediaRef.current;
      if (!el) return;
      const now = Math.floor(Number(el.currentTime) || 0);
      const started = now > 0 || el.paused === false;
      const d = Number(el.duration);
      const duration = Number.isFinite(d) && d > 0 ? d : fallbackDuration;
      setPb((prev) =>
        prev.t === now && prev.started === started && prev.duration === duration ? prev : { t: now, started, duration },
      );
    };
    read();
    const id = window.setInterval(read, 500);
    return () => window.clearInterval(id);
  }, [mediaRef, fallbackDuration]);

  const starts = useMemo(() => chapters.map((c) => chapterSeconds(c.at)), [chapters]);
  const lengths = starts.map((s, i) => Math.max(1, (starts[i + 1] ?? pb.duration) - s));
  let at = 0;
  while (at + 1 < starts.length && pb.t >= starts[at + 1]) at++;
  const current = pb.started ? at : null;

  // The panel keeps the section playing in view. Its own scroll only: never
  // scrollIntoView, which would move the page under someone reading it.
  useEffect(() => {
    if (layout !== 'panel' || current === null) return;
    const list = listRef.current;
    const item = list?.children[current] as HTMLElement | undefined;
    if (!list || !item) return;
    const top = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
    list.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [current, layout]);

  /** How much of section i has played, 0 to 1. */
  const filled = (i: number) => {
    if (current === null || i > current) return 0;
    if (i < current) return 1;
    return Math.min(1, Math.max(0, (pb.t - starts[i]) / lengths[i]));
  };

  const strip = (
    <span className="flex w-full gap-[3px]" aria-hidden="true">
      {lengths.map((len, i) => (
        <span key={i} className="h-1 min-w-0 overflow-hidden rounded-full bg-white/[0.12]" style={{ flex: `${len} 1 0%` }}>
          <span className="block h-full rounded-full bg-blue-400 transition-[width] duration-500 ease-linear" style={{ width: `${filled(i) * 100}%` }} />
        </span>
      ))}
    </span>
  );

  const rows = chapters.map((c, i) => {
    const active = i === current;
    const done = current !== null && i < current;
    return (
      <li
        key={c.at}
        aria-current={active ? 'true' : undefined}
        className={`flex items-center gap-3 px-3.5 py-2.5 sm:px-4 ${i > 0 ? 'border-t border-white/[0.06]' : ''} ${
          active ? 'bg-blue-500/[0.12]' : ''
        }`}
      >
        {/* The section's number, not its start time: the times added up to
            the video's length, which the page no longer shows. */}
        <span
          className={`w-7 shrink-0 rounded-md py-0.5 text-center text-xs font-semibold tabular-nums ${
            active ? 'bg-blue-600 text-white' : done ? 'bg-white/[0.04] text-white/55' : 'bg-white/[0.06] text-blue-300'
          }`}
        >
          {i + 1}
        </span>
        <span
          className={`min-w-0 flex-1 ${layout === 'panel' ? 'text-[13px] leading-snug' : 'text-sm'} ${
            active ? 'font-semibold text-white' : done ? 'text-white/55' : 'text-white/80'
          }`}
        >
          {c.title}
        </span>
        {active ? (
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-blue-300">Playing</span>
        ) : done ? (
          <Check size={14} className="shrink-0 text-white/55" aria-label="Watched" />
        ) : null}
      </li>
    );
  });

  if (layout === 'panel') {
    return (
      <aside
        aria-label="Sections of this training"
        className="absolute left-full top-0 bottom-0 ml-5 flex w-60 flex-col overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-white/[0.03] text-left"
      >
        <span className="block shrink-0 border-b border-white/[0.06] px-4 pb-3 pt-3">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-white/55">
            {current !== null ? `Section ${current + 1} of ${chapters.length}` : `${chapters.length} sections`}
          </span>
          <span className="mt-2 block">{strip}</span>
        </span>
        <ol ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {rows}
        </ol>
      </aside>
    );
  }

  return (
    <div className={`mt-3 text-left max-sm:mx-4 ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="block w-full cursor-pointer rounded-xl border border-[var(--glass-border)] bg-white/[0.03] px-3.5 pb-3 pt-2.5 text-left transition-colors hover:bg-white/[0.06] sm:px-4"
      >
        <span className="flex items-center gap-3">
          <ListVideo size={18} className="shrink-0 text-blue-400" aria-hidden="true" />
          <span className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-white/55 sm:text-xs">
              {current !== null ? `Section ${current + 1} of ${chapters.length}` : `${chapters.length} sections`}
            </span>
            <span className="truncate text-sm font-semibold text-white/90">
              {current !== null ? chapters[current].title : 'See what this training covers'}
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-white/50 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </span>
        <span className="mt-2.5 block">{strip}</span>
      </button>

      {open && (
        <ol id={listId} className="mt-2 overflow-hidden rounded-xl border border-[var(--glass-border)] bg-white/[0.02]">
          {rows}
        </ol>
      )}
    </div>
  );
}
