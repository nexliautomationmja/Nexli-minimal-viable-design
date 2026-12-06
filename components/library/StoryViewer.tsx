'use client';

// ---------------------------------------------------------------------------
// The library's Stories player (Marcel, 2026-11-30: stories that work on a
// desktop as well as a phone, with "an actual video rather than a photo").
// Opened from the story circles, or from the expand button on any video in
// the feed. It plays a circle's videos back to back, then the next circle's.
//
//   PHONE    Full screen. Tap the left third to go back, anywhere else for
//            the next video. Hold to pause. Swipe sideways for the next or
//            previous circle, down to close. The back gesture closes it too.
// CARDS play too (Marcel, 2026-12-01): a circle can lead with a carousel
// (the price, the system), and its cards show for CARD_MS each, with the
// same progress bars, taps and hold to pause. A card with its own link
// (the system's "01 · Click through the live website") puts that link
// under it in place of "See the full post".
//
//   DESKTOP  A 9:16 card on a blurred backdrop, the topics either side
//            peeking in (click one to jump to it), arrows beside the card.
//            ← → step, Space pauses, M mutes, Esc closes.
//
// ONE PLAYER for the whole session: the same <mux-player> changes video, so
// once the viewer has turned the sound on (or the browser allowed it from
// the tap that opened the stories), every video after it plays with sound,
// iPhone included. The feed's videos hold still underneath (feed-context's
// overlay) and the one on screen carries on when this closes.
//
// Watching here ticks a post the same way the feed does (util.watchToSee),
// so stories fill the call-prep checklist too.
//
// Spans and divs, no <p> or <h*>: globals.css colours those over text-*.
// ---------------------------------------------------------------------------
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, MessageCircle, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useFeed } from './feed-context';
import { AUTHORS, AuthorAvatar } from './authors';
import { NexliMark } from './Cards';
import { CIRCLE_CROP, stillOf, videoOf, type StoryPos, type CircleStory } from './stories';
import { ImageView, ShowcaseView, TextCardView } from './Cards';
import { ScenarioCardView } from './ScenarioCards';
import { clock, posterOf, watchToSee } from './util';

const FeedPlayer = dynamic(() => import('./FeedPlayer'), { ssr: false });

/** How it was closed: to a post in the feed, to a circle's posts, or just closed. */
export interface StoryClose {
  goTo?: string;
  /** A circle's id (STORIES): show all of its posts. */
  story?: string;
}

// The card is 9:16. On a phone it is as big as the screen allows above the
// action bar; from 768px up it sits on the backdrop, at most 860px tall.
const CSS = `
.lib-story-card{width:min(100vw,calc((100svh - 72px - env(safe-area-inset-top) - env(safe-area-inset-bottom)) * 9 / 16));aspect-ratio:9/16;border-radius:10px}
.lib-story-row{width:min(100vw,calc((100svh - 72px - env(safe-area-inset-top) - env(safe-area-inset-bottom)) * 9 / 16))}
.lib-story-side{width:calc(min(100svh - 120px,860px) * 9 / 16 * .42);aspect-ratio:9/16}
@media (min-width:768px){.lib-story-card{width:calc(min(100svh - 120px,860px) * 9 / 16);border-radius:14px}.lib-story-row{width:calc(min(100svh - 120px,860px) * 9 / 16)}}
`;

const FOCUSABLE = 'button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])';

/** How long a card shows before the next item: long enough to read a slide. */
const CARD_MS = 6500;

export default function StoryViewer({
  stories,
  start,
  seen,
  markSeen,
  onClose,
}: {
  stories: CircleStory[];
  start: StoryPos;
  seen: Set<string>;
  markSeen: (id: string) => void;
  onClose: (how: StoryClose) => void;
}) {
  const { soundOn, setSoundOn, setOverlay } = useFeed();
  const [pos, setPos] = useState<StoryPos>(start);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [progress, setProgress] = useState(0);
  const [restart, setRestart] = useState(0);
  const [dragY, setDragY] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);
  const watched = useRef(0);
  const cardElapsed = useRef(0);
  const itemStarted = useRef(0);
  const lastVideo = useRef<string | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const story = stories[pos.t];
  const item = story.items[pos.i];
  const v = videoOf(item);
  const card = v ? null : item.media;
  // A card with a link of its own (the system carousel's slides).
  const cardCta = card?.kind === 'showcase' ? card.cta : undefined;
  const author = AUTHORS[item.post.author.kind];
  const muted = !soundOn || blocked;
  const hook = item.post.caption.split('\n\n')[0];

  // ── Closing, and the back gesture ────────────────────────────────────────
  // Opening adds ?story=<circle> to the history, so the phone's back gesture
  // closes the stories instead of leaving the page. Closing from a button
  // goes back through that entry first, then tells the feed.
  const pushed = useRef(false);
  const closing = useRef<StoryClose | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);

  const close = useCallback((how: StoryClose = {}) => {
    if (closing.current) return;
    closing.current = how;
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
      fallback.current = setTimeout(() => onCloseRef.current(how), 600);
    } else onCloseRef.current(how);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    // Not twice: React's dev double-mount would leave an extra entry.
    if (!url.searchParams.has('story')) {
      url.searchParams.set('story', stories[start.t].circle.id);
      window.history.pushState(null, '', url);
    }
    pushed.current = true;
    const onPop = () => {
      if (fallback.current) clearTimeout(fallback.current);
      if (closing.current) {
        onCloseRef.current(closing.current);
        return;
      }
      pushed.current = false;
      closing.current = {};
      onCloseRef.current({});
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Open: hold the page still, pause the feed, sound on ──────────────────
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    setOverlay(true);
    // Opened by a tap, so the browser lets it play with sound, the way
    // Instagram's stories do. If it refuses, "Tap for sound" shows.
    setSoundOn(true);
    dialog.current?.focus({ preventScroll: true });
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      html.style.overflow = prevOverflow;
      setOverlay(false);
      document.removeEventListener('visibilitychange', onVis);
      opener?.focus?.({ preventScroll: true });
    };
  }, [setOverlay, setSoundOn]);

  // ── Moving between videos ────────────────────────────────────────────────
  const nextPos = (p: StoryPos): StoryPos | null =>
    p.i + 1 < stories[p.t].items.length ? { t: p.t, i: p.i + 1 } : p.t + 1 < stories.length ? { t: p.t + 1, i: 0 } : null;
  const prevPos = (p: StoryPos): StoryPos | null => (p.i > 0 ? { t: p.t, i: p.i - 1 } : p.t > 0 ? { t: p.t - 1, i: 0 } : null);

  const next = () => {
    const n = nextPos(pos);
    if (n) setPos(n);
    else close();
  };
  const prev = () => {
    const n = prevPos(pos);
    if (n) setPos(n);
    else setRestart((r) => r + 1); // the very first video: from the top again
  };
  const nextTopic = () => (pos.t + 1 < stories.length ? setPos({ t: pos.t + 1, i: 0 }) : close());
  const prevTopic = () => setPos({ t: Math.max(0, pos.t - 1), i: 0 });

  useEffect(() => {
    watched.current = 0;
    cardElapsed.current = 0;
    itemStarted.current = performance.now();
    setProgress(0);
    setPaused(false);
    if (v) {
      // Two chapters of the same file (Daniela's intro) don't reload, so the
      // player is sent to this chapter's start. A new file starts at its own.
      if (lastVideo.current === v.playbackId) setRestart((r) => r + 1);
      lastVideo.current = v.playbackId;
    } else {
      lastVideo.current = null;
      // A carousel counts as seen once its last slide shows, as in the feed.
      const m = item.post.media;
      if (m.kind !== 'carousel' || item.slide >= m.slides.length - 1) {
        if (!seen.has(item.post.id)) markSeen(item.post.id);
      }
    }
    // The next video's poster, so a tap shows a picture straight away.
    const n = nextPos(pos);
    const nv = n ? videoOf(stories[n.t].items[n.i]) : null;
    if (nv) new Image().src = posterOf(nv, 720);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.key]);

  // A card's clock: it fills its bar over CARD_MS, then moves on. Held,
  // paused or in a background tab, it stops.
  useEffect(() => {
    if (v || paused || held || pageHidden) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      cardElapsed.current += now - last;
      last = now;
      const p = Math.min(1, cardElapsed.current / CARD_MS);
      setProgress(p);
      if (p >= 1) {
        next();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.key, paused, held, pageHidden]);

  const ended = () => {
    // An "ended" from the last video while this one loads: not this one's.
    if (performance.now() - itemStarted.current < 1200) return;
    next();
  };

  const watch = (d: number) => {
    if (!v) return;
    watched.current += d;
    if (watched.current >= watchToSee(v) && !seen.has(item.post.id)) markSeen(item.post.id);
  };

  const toggleSound = () => {
    if (muted) {
      setBlocked(false);
      setSoundOn(true);
    } else setSoundOn(false);
  };

  // ── Keys ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const onControl = (e.target as HTMLElement | null)?.closest?.('button,a');
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.key === ' ' && !onControl) {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'm' || e.key === 'M') {
        toggleSound();
      } else if (e.key === 'Tab' && dialog.current) {
        // Keep focus inside the stories while they're open.
        const els = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ── Touch and mouse on the video ─────────────────────────────────────────
  const gesture = useRef<{ x: number; y: number; id: number; held: boolean; moved: boolean; timer: ReturnType<typeof setTimeout> | null } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = { x: e.clientX, y: e.clientY, id: e.pointerId, held: false, moved: false, timer: null as ReturnType<typeof setTimeout> | null };
    g.timer = setTimeout(() => {
      g.held = true;
      setHeld(true);
    }, 220);
    gesture.current = g;
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) > 10) {
      g.moved = true;
      if (g.timer) clearTimeout(g.timer);
      if (g.held) {
        g.held = false;
        setHeld(false);
      }
    }
    if (g.moved) setDragY(dy > 0 && dy > Math.abs(dx) ? dy : 0);
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (g.timer) clearTimeout(g.timer);
    setDragY(0);
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (g.held) {
      setHeld(false);
      return;
    }
    if (g.moved) {
      if (dy > 90 && dy > Math.abs(dx)) close();
      else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? nextTopic : prevTopic)();
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    (e.clientX - r.left < r.width * 0.3 ? prev : next)();
  };
  const onCancel = () => {
    const g = gesture.current;
    if (g?.timer) clearTimeout(g.timer);
    gesture.current = null;
    setDragY(0);
    setHeld(false);
  };

  const chrome = held ? 'opacity-0' : 'opacity-100';
  const atStart = pos.t === 0 && pos.i === 0;

  return (
    <div
      ref={dialog}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Stories: ${story.circle.label}`}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] outline-none md:bg-[#020617]/95 md:backdrop-blur-xl"
      style={{ colorScheme: 'dark' }}
    >
      <style>{CSS}</style>

      {/* Desktop: the backdrop closes it; the mark and a close button in the corners. */}
      <button type="button" tabIndex={-1} aria-label="Close stories" onClick={() => close()} className="absolute inset-0 hidden cursor-default md:block" />
      <span className="pointer-events-none absolute left-6 top-5 hidden items-center gap-2 md:flex">
        <NexliMark className="h-7 w-7" />
        <span className="text-[19px] font-black tracking-tighter text-white">NEXLI</span>
      </span>
      <button
        type="button"
        onClick={() => close()}
        aria-label="Close stories"
        className="absolute right-5 top-5 hidden h-11 w-11 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 md:flex"
      >
        <X className="h-7 w-7" aria-hidden="true" />
      </button>

      <div className="relative flex items-center gap-20">
        {/* The topics before this one, peeking in (wide screens) */}
        <div className="hidden items-center gap-6 lg:flex">
          <span className="hidden 2xl:block">
            <Side stories={stories} n={pos.t - 2} seen={seen} onPick={(t) => setPos({ t, i: 0 })} />
          </span>
          <Side stories={stories} n={pos.t - 1} seen={seen} onPick={(t) => setPos({ t, i: 0 })} />
        </div>

        <div className="relative flex flex-col">
          <div
            className="lib-story-card relative overflow-hidden bg-black shadow-2xl shadow-black/60"
            style={{
              transform: dragY ? `translateY(${dragY}px) scale(${1 - Math.min(dragY, 300) / 1500})` : undefined,
              transition: dragY ? 'none' : 'transform 0.2s ease',
            }}
          >
            {v ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={`poster-${item.key}`} src={posterOf(v, 720)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0">
                  <FeedPlayer
                    playbackId={v.playbackId}
                    title={v.title}
                    poster={posterOf(v, 720)}
                    start={v.start}
                    end={v.end}
                    playing={!paused && !held && !pageHidden}
                    muted={muted}
                    restartToken={restart}
                    loop={false}
                    onEnded={ended}
                    onWatched={watch}
                    onBlocked={() => setBlocked(true)}
                    onProgress={setProgress}
                  />
                </div>
              </>
            ) : (
              // A card (4:5), in the middle of the 9:16 story, on the feed's navy.
              <div key={`card-${item.key}`} className="absolute inset-0 flex items-center bg-[#050a18]">
                <div className="relative w-full" style={{ aspectRatio: '4 / 5' }}>
                  {card?.kind === 'text' ? (
                    <TextCardView card={card} />
                  ) : card?.kind === 'showcase' ? (
                    <ShowcaseView card={card} />
                  ) : card?.kind === 'image' ? (
                    <ImageView image={card} />
                  ) : card?.kind === 'scenarios' ? (
                    <ScenarioCardView card={card} />
                  ) : null}
                </div>
              </div>
            )}

            {/* Taps, holds and swipes */}
            <div
              className="absolute inset-0 z-10 cursor-pointer touch-none select-none [-webkit-tap-highlight-color:transparent]"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onCancel}
              onContextMenu={(e) => e.preventDefault()}
              aria-hidden="true"
            />

            {/* Top: progress, who, controls */}
            <div className={`pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/65 via-black/25 to-transparent px-3 pb-10 pt-3 transition-opacity duration-200 ${chrome}`}>
              <div className="flex gap-1" aria-hidden="true">
                {story.items.map((x, n) => (
                  <span key={x.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                    <span className="block h-full rounded-full bg-white" style={{ width: `${(n < pos.i ? 1 : n === pos.i ? progress : 0) * 100}%` }} />
                  </span>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <AuthorAvatar kind={item.post.author.kind} size={30} />
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13.5px] font-bold text-white">{author.handle}</span>
                    {author.ai && <span className="rounded bg-white/20 px-1 py-px text-[10px] font-bold uppercase tracking-wide text-white">AI</span>}
                    <span className="text-white/50">·</span>
                    <span className="truncate text-[13px] font-semibold text-white/85">{story.circle.label}</span>
                  </div>
                  <span className="block text-[11.5px] tabular-nums text-white/65">
                    {pos.i + 1} of {story.items.length}
                    {v ? ` · ${clock(v.seconds)}` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play' : 'Pause'}
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                  {paused ? <Play className="h-5 w-5 fill-white" aria-hidden="true" /> : <Pause className="h-5 w-5 fill-white" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
                  className={`pointer-events-auto h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${v ? 'flex' : 'invisible flex'}`}
                >
                  {muted ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => close()}
                  aria-label="Close stories"
                  className="pointer-events-auto -mr-1 flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 md:hidden"
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
            </div>

            {paused && !held && (
              <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm">
                <Play className="ml-1 h-7 w-7 fill-white text-white" aria-hidden="true" />
              </span>
            )}

            {v && muted && blocked && (
              <button
                type="button"
                onClick={toggleSound}
                className="absolute bottom-24 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-[13px] font-bold text-[#0b1220] shadow-xl shadow-black/40"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Tap for sound
              </button>
            )}

            {/* Bottom: the post's hook */}
            <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pb-4 pt-14 transition-opacity duration-200 ${chrome}`}>
              <span className="line-clamp-2 text-[14px] leading-snug text-white/95">{hook}</span>
            </div>
          </div>

          {/* Under the card: to the post, to the circle's posts, to Daniela */}
          {/* lib-story-row: exactly the card's width, so a long link label
              truncates instead of widening the column and pushing the card
              off centre. */}
          <div className={`lib-story-row mt-3 flex items-center gap-2 px-3 transition-opacity duration-200 md:px-0 ${chrome}`}>
            {cardCta ? (
              // The slide's own link, to its part of /booking-confirmed-b.
              <a
                href={cardCta.href}
                target="_blank"
                rel="noopener"
                onClick={() => setPaused(true)}
                className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-bold text-[#0b1220] transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <span className="truncate">{cardCta.label}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => close({ goTo: item.post.id })}
                className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-bold text-[#0b1220] transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <span className="truncate">See the full post</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => close({ story: story.circle.id })}
              aria-label={`All posts on ${story.circle.label}`}
              className="h-11 shrink-0 rounded-full border border-white/20 px-4 text-[13.5px] font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              All posts
            </button>
            <Link
              href="/candor"
              target="_blank"
              rel="noopener"
              aria-label="Ask Daniela"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              <MessageCircle className="h-5 w-5 -scale-x-100" aria-hidden="true" />
            </Link>
          </div>

          {/* Desktop: arrows beside the card */}
          {!atStart && (
            <button
              type="button"
              onClick={prev}
              aria-label="Previous"
              className="absolute -left-16 top-[calc(50%-28px)] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 md:flex"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={next}
            aria-label="Next"
            className="absolute -right-16 top-[calc(50%-28px)] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 md:flex"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* The topics after this one */}
        <div className="hidden items-center gap-6 lg:flex">
          <Side stories={stories} n={pos.t + 1} seen={seen} onPick={(t) => setPos({ t, i: 0 })} />
          <span className="hidden 2xl:block">
            <Side stories={stories} n={pos.t + 2} seen={seen} onPick={(t) => setPos({ t, i: 0 })} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** A neighbouring circle on a desktop: its first video's frame, dimmed, with its circle. */
function Side({ stories, n, seen, onPick }: { stories: CircleStory[]; n: number; seen: Set<string>; onPick: (t: number) => void }) {
  const s = stories[n];
  // An empty slot keeps the card in the middle at the first and last topics.
  if (!s) return <span className="lib-story-side block" aria-hidden="true" />;
  // Its first video's frame (a circle may open on cards), and its circle's video.
  const videos = s.items.map(videoOf).filter((x): x is NonNullable<typeof x> => !!x);
  const circle = videoOf(s.items.find((x) => x.post.id === s.circle.preview) ?? s.items[0]) ?? videos[0];
  const first = videos[0] ?? circle;
  const fresh = s.items.some((x) => !seen.has(x.post.id));
  return (
    <button
      type="button"
      onClick={() => onPick(n)}
      aria-label={`Watch ${s.circle.label}`}
      className="lib-story-side group relative block overflow-hidden rounded-xl bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={posterOf(first, 360)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55 transition-opacity duration-200 group-hover:opacity-80" loading="lazy" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/40" />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-2">
        <span
          className="rounded-full p-[2.5px]"
          style={{ background: fresh ? 'conic-gradient(from 210deg, #2563eb, #22d3ee, #60a5fa, #2563eb)' : 'rgba(255,255,255,0.3)' }}
        >
          <span className="block h-14 w-14 overflow-hidden rounded-full border-[3px] border-black bg-[#0b1220]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={stillOf(circle)} alt="" className="h-full w-full object-cover" style={CIRCLE_CROP} loading="lazy" />
          </span>
        </span>
        <span className="text-center text-[13px] font-bold leading-tight text-white">{s.circle.label}</span>
      </span>
    </button>
  );
}
