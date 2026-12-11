'use client';

// ---------------------------------------------------------------------------
// One post in the library: header, media, the link bar, the action row and
// the caption, in Instagram's order.
//
// NO COUNTS. No likes, views or comments are shown: invented numbers on a
// page selling to CPAs read as a claim. The heart and the bookmark are the
// viewer's own, kept in their browser.
//
// SEEN: a video when enough of it has played (util.watchToSee), a carousel
// when its last slide has been reached, anything else after a few seconds
// mostly on screen. That tick is what fills the call-prep checklist.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, Heart, MessageCircle, Send } from 'lucide-react';
import type { LibraryPost, LibraryTopic, Slide } from '@/lib/education-library';
import FeedVideo from './FeedVideo';
import { ImageView, ShowcaseView, TextCardView } from './Cards';
import { ScenarioCardView } from './ScenarioCards';
import { AUTHORS, AuthorAvatar } from './authors';
import { postLength } from './util';

function SlideView({
  slide,
  videoKey,
  enabled,
  onSeen,
  onExpand,
}: {
  slide: Slide;
  videoKey: string;
  enabled: boolean;
  onSeen: () => void;
  onExpand?: () => void;
}) {
  switch (slide.kind) {
    case 'video':
      return <FeedVideo video={slide} videoKey={videoKey} enabled={enabled} onSeen={onSeen} onExpand={onExpand} />;
    case 'text':
      return <TextCardView card={slide} />;
    case 'showcase':
      return <ShowcaseView card={slide} />;
    case 'image':
      return <ImageView image={slide} />;
    case 'scenarios':
      return <ScenarioCardView card={slide} />;
  }
}

function Carousel({
  post,
  slides,
  index,
  setIndex,
  onSeen,
  onWatch,
}: {
  post: LibraryPost;
  slides: Slide[];
  index: number;
  setIndex: (i: number) => void;
  onSeen: () => void;
  onWatch?: (slide: number) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };
  // The arrows show on phones too (Marcel, 2026-12-04: "show an arrow on
  // the right-hand side so they know to swipe or click on the arrow ...
  // on mobile"). They used to appear on hover only, which a phone never
  // does, so nothing said there was more to swipe. Until this carousel has
  // been swiped once, the next arrow nudges toward the next slide, like
  // the arrow pointing at Save. A carousel only counts as seen at its last
  // slide, so getting them through it is what ticks its question.
  const [swiped, setSwiped] = useState(false);
  useEffect(() => {
    if (index > 0) setSwiped(true);
  }, [index]);
  return (
    <div className="group absolute inset-0">
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
          if (i !== index) setIndex(i);
        }}
        // Keyboard users (WCAG 2.1.1): the track takes focus and the arrow
        // keys page through it, the same as the buttons below.
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${slides.length} slides. Use the arrow keys to move between them.`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && index < slides.length - 1) { e.preventDefault(); go(index + 1); }
          if (e.key === 'ArrowLeft' && index > 0) { e.preventDefault(); go(index - 1); }
        }}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => (
          <div key={i} className="relative h-full w-full shrink-0 snap-center snap-always" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            <SlideView slide={s} videoKey={`${post.id}-${i}`} enabled={i === index} onSeen={onSeen} onExpand={onWatch && (() => onWatch(i))} />
          </div>
        ))}
      </div>
      <span className="pointer-events-none absolute right-3 top-3 z-30 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-semibold tabular-nums text-white">
        {index + 1}/{slides.length}
      </span>
      {/* 44px tap targets around a 36px circle; the circle is what shows. */}
      {index > 0 && (
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="Previous slide"
          className="absolute left-1 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-lg shadow-black/40">
            <ChevronLeft className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" />
          </span>
        </button>
      )}
      {index < slides.length - 1 && (
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Next slide"
          className="absolute right-1 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-lg shadow-black/40 ${swiped ? '' : 'swipe-nudge'}`}>
            <ChevronRight className="h-5 w-5" strokeWidth={2.75} aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}

function Caption({ handle, text }: { handle: string; text: string }) {
  const [open, setOpen] = useState(false);
  const paras = text.split('\n\n');
  const long = text.length > 140 || paras.length > 1;
  return (
    <div className="text-[14px] leading-[1.5] text-white/90">
      {open || !long ? (
        paras.map((para, i) => (
          <span key={i} className={`block whitespace-pre-line ${i ? 'mt-2.5' : ''}`}>
            {i === 0 && <span className="mr-1.5 font-bold text-white">{handle}</span>}
            {para}
          </span>
        ))
      ) : (
        <span className="block">
          <span className="mr-1.5 font-bold text-white">{handle}</span>
          {paras[0].length > 140 ? `${paras[0].slice(0, 140).replace(/\s+\S*$/, '')}…` : paras[0]}{' '}
          <button type="button" onClick={() => setOpen(true)} className="font-medium text-white/50 hover:text-white/80">
            more
          </button>
        </span>
      )}
    </div>
  );
}

export interface PostState {
  seen: boolean;
  liked: boolean;
  saved: boolean;
}

export default function PostCard({
  post,
  topic,
  state,
  markSeen,
  onLike,
  onSave,
  onShare,
  onTopic,
  onWatch,
}: {
  post: LibraryPost;
  topic: LibraryTopic;
  state: PostState;
  /** Stable across renders, so a still post's on-screen timer isn't reset by other posts' ticks. */
  markSeen: (id: string) => void;
  onLike: () => void;
  onSave: () => void;
  onShare: () => void;
  onTopic: () => void;
  /** Open one of its videos (by slide) in the Stories player. */
  onWatch?: (slide: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [burst, setBurst] = useState(false);
  const onSeen = useCallback(() => markSeen(post.id), [markSeen, post.id]);
  const m = post.media;
  const slides = m.kind === 'carousel' ? m.slides : null;
  const author = AUTHORS[post.author.kind];
  const current = slides?.[index];
  const cta = (current?.kind === 'showcase' && current.cta) || post.cta;
  const length = postLength(post);
  // Every post is vertical. Reels and 9:16 ads show whole, at 9:16, because
  // creatives carry text at the very top and bottom that a 4:5 crop cuts
  // off; the cards are 4:5. A carousel with any 9:16 slide is 9:16 throughout.
  const tall = (slides ?? [m as Slide]).some((s) => s.kind === 'video' || (s.kind === 'image' && s.ratio <= 0.6));

  // A still post (a card, a showcase, a picture): seen after 2.5s mostly on screen.
  useEffect(() => {
    if (m.kind === 'video' || m.kind === 'carousel' || state.seen) return;
    const el = box.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) t ??= setTimeout(onSeen, 2500);
        else if (t) {
          clearTimeout(t);
          t = null;
        }
      },
      { threshold: [0, 0.6, 1] },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (t) clearTimeout(t);
    };
  }, [m.kind, state.seen, onSeen]);

  // A carousel: seen once its last slide has shown.
  useEffect(() => {
    if (slides && index >= slides.length - 1 && !state.seen) onSeen();
  }, [slides, index, state.seen, onSeen]);

  const like = () => {
    if (!state.liked) {
      setBurst(true);
      setTimeout(() => setBurst(false), 700);
    }
    onLike();
  };

  return (
    <article id={`p-${post.id}`} className="scroll-mt-20 border-b border-white/10 pb-4 sm:rounded-xl sm:border sm:bg-white/[0.015] sm:pb-3">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-2.5">
        <AuthorAvatar kind={post.author.kind} ring={!state.seen} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[14px] font-bold text-white">{author.handle}</span>
            {author.ai && <span className="rounded bg-white/10 px-1 py-px text-[10px] font-bold uppercase tracking-wide text-white/70">AI</span>}
            <span className="text-white/55">·</span>
            <button type="button" onClick={onTopic} className="truncate text-[13px] font-semibold text-cyan-300/90 hover:text-cyan-200">
              {topic.label}
            </button>
          </div>
          <span className="block truncate text-[12px] text-white/55">{author.sub ?? (length ? (m.kind === 'video' ? `Video · ${length}` : length) : 'Nexli Automation')}</span>
        </div>
        {state.seen ? (
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-400/90">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Seen
          </span>
        ) : (
          length && author.sub && <span className="text-[12px] font-medium tabular-nums text-white/55">{length}</span>
        )}
      </div>

      {/* Media. A 9:16 frame is capped to the screen's height (less the bars),
          so a whole reel fits on a laptop screen. On a phone the black either
          side is the frame; in a card (sm and up) the reel sits on the card
          itself, with rounded corners, instead of in black bars. */}
      <div className={tall ? 'bg-black sm:bg-transparent' : 'bg-black'}>
      <div
        ref={box}
        className={`relative mx-auto overflow-hidden bg-black ${tall ? 'sm:rounded-lg' : ''}`}
        style={tall ? { aspectRatio: '9 / 16', width: 'min(100%, calc((100svh - 8.5rem) * 9 / 16))' } : { aspectRatio: '4 / 5', width: '100%' }}
        onDoubleClick={() => !state.liked && like()}
      >
        {slides ? (
          <Carousel post={post} slides={slides} index={index} setIndex={setIndex} onSeen={onSeen} onWatch={onWatch} />
        ) : (
          <SlideView slide={m as Slide} videoKey={post.id} enabled onSeen={onSeen} onExpand={onWatch && (() => onWatch(0))} />
        )}
        {burst && (
          <Heart className="pointer-events-none absolute left-1/2 top-1/2 z-40 h-24 w-24 -translate-x-1/2 -translate-y-1/2 animate-[ping_0.7s_ease-out_1] fill-white text-white drop-shadow-2xl" aria-hidden="true" />
        )}
      </div>
      </div>

      {/* The link bar, the way a sponsored post carries one. In a carousel
          a slide can have its own, which shows while it does. */}
      {cta && (
        <Link
          href={cta.href}
          target="_blank"
          rel="noopener"
          className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#2563eb]/25 to-[#06b6d4]/15 px-3 py-2.5 text-[14px] font-bold text-white transition-colors hover:from-[#2563eb]/40 hover:to-[#06b6d4]/25"
        >
          {cta.label}
          <ExternalLink className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        </Link>
      )}

      {/* Actions */}
      <div className="relative flex items-center px-1.5 pt-1.5">
        <button type="button" onClick={like} aria-label={state.liked ? 'Unlike' : 'Like'} aria-pressed={state.liked} className="p-1.5 transition-transform active:scale-90">
          <Heart className={`h-[26px] w-[26px] ${state.liked ? 'fill-[#ff3040] text-[#ff3040]' : 'text-white'}`} aria-hidden="true" />
        </button>
        <Link href="/candor" target="_blank" rel="noopener" aria-label="Ask Daniela about this" className="p-1.5">
          <MessageCircle className="h-[26px] w-[26px] -scale-x-100 text-white" aria-hidden="true" />
        </Link>
        <button type="button" onClick={onShare} aria-label="Share this post" className="p-1.5">
          <Send className="h-[25px] w-[25px] text-white" aria-hidden="true" />
        </button>
        {slides && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 gap-1 pt-1.5" aria-hidden="true">
            {slides.map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === index ? 'bg-[#22d3ee]' : 'bg-white/25'}`} />
            ))}
          </span>
        )}
        <button type="button" onClick={onSave} aria-label={state.saved ? 'Remove from saved' : 'Save'} aria-pressed={state.saved} className="ml-auto p-1.5">
          <Bookmark className={`h-[25px] w-[25px] ${state.saved ? 'fill-white text-white' : 'text-white'}`} aria-hidden="true" />
        </button>
      </div>

      {/* Caption */}
      <div className="space-y-1.5 px-3 pt-1">
        <Caption handle={author.handle} text={post.caption} />
        {post.answers && (
          <span className="block text-[13px] text-white/50">
            Answers: <span className="text-white/70">“{post.answers}”</span>
          </span>
        )}
      </div>
    </article>
  );
}
