'use client';

// ---------------------------------------------------------------------------
// A video in the library feed, the way Instagram plays one:
//
//   - Every video is a 9:16 reel (lib/education-library: vertical only),
//     shown whole: PostCard gives it a 9:16 frame.
//   - It plays, muted, once 60% of it is on screen, and pauses when it
//     leaves. One at a time (feed-context).
//   - Tap anywhere to turn the feed's sound on or off. The first time a reel
//     gets sound it starts again from the top, so nobody hears Daniela from
//     mid-sentence.
//   - If the browser refuses sound without a tap it counts, the video keeps
//     playing muted and says "Tap for sound".
//
// Until its post is within a screen or so, it is only a poster image; the
// player itself (FeedPlayer, next/dynamic) mounts on approach and unmounts
// when it is far away again.
//
// The expand button (bottom right, beside the sound icon) opens it in the
// Stories player, full size on any screen. While that is open, this holds
// still (feed-context's overlay) and carries on after.
// ---------------------------------------------------------------------------
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Maximize2, Play, Volume2, VolumeX } from 'lucide-react';
import type { VideoMedia } from '@/lib/education-library';
import { useFeed } from './feed-context';
import { posterOf, watchToSee } from './util';

const FeedPlayer = dynamic(() => import('./FeedPlayer'), { ssr: false });

export default function FeedVideo({
  video,
  videoKey,
  enabled = true,
  onSeen,
  onExpand,
}: {
  video: VideoMedia;
  /** Unique on the page: a post id, plus the slide for a carousel. */
  videoKey: string;
  /** False for a carousel slide that isn't the one showing. */
  enabled?: boolean;
  onSeen: () => void;
  /** Open this video in the Stories player. */
  onExpand?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const { soundOn, setSoundOn, active, claim, release, overlay } = useFeed();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [heard, setHeard] = useState(false);
  const [restart, setRestart] = useState(0);
  const [progress, setProgress] = useState(0);
  const watched = useRef(0);
  const seen = useRef(false);
  const poster = posterOf(video, 720);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const nearObs = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '900px 0px' });
    const visObs = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    nearObs.observe(el);
    visObs.observe(el);
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      nearObs.disconnect();
      visObs.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (visible && enabled) claim(videoKey);
    else release(videoKey);
  }, [visible, enabled, videoKey, claim, release]);
  useEffect(() => () => release(videoKey), [videoKey, release]);

  const playing = active === videoKey && visible && enabled && !pageHidden && !overlay;
  const muted = !soundOn || blocked;
  const mounted = near && enabled;

  const tap = () => {
    if (muted) {
      setSoundOn(true);
      setBlocked(false);
      if (!heard) {
        setHeard(true);
        setRestart((r) => r + 1);
      }
      claim(videoKey);
    } else {
      setSoundOn(false);
    }
  };

  const watch = (d: number) => {
    watched.current += d;
    if (!seen.current && watched.current >= watchToSee(video)) {
      seen.current = true;
      onSeen();
    }
  };

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />

      {mounted && (
        <div className="absolute inset-0">
          <FeedPlayer
            playbackId={video.playbackId}
            title={video.title}
            poster={poster}
            start={video.start}
            end={video.end}
            playing={playing}
            muted={muted}
            restartToken={restart}
            onWatched={watch}
            onBlocked={() => setBlocked(true)}
            onProgress={setProgress}
          />
        </div>
      )}

      {/* The whole frame is the sound switch. */}
      <button
        type="button"
        onClick={tap}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        className="absolute inset-0 z-10 cursor-pointer [-webkit-tap-highlight-color:transparent]"
      />

      {!mounted && (
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm">
          <Play className="ml-0.5 h-6 w-6 fill-white text-white" aria-hidden="true" />
        </span>
      )}

      {mounted && muted && blocked && (
        <span className="pointer-events-none absolute bottom-16 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] font-bold text-[#0b1220] shadow-xl shadow-black/40">
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          Tap for sound
        </span>
      )}

      {onExpand && (
        <button
          type="button"
          onClick={onExpand}
          aria-label="Watch full screen"
          title="Watch full screen"
          className="absolute bottom-2 right-11 z-20 flex h-9 w-9 items-center justify-center rounded-full [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 transition-colors hover:bg-black/75">
            <Maximize2 className="h-3.5 w-3.5 text-white" aria-hidden="true" />
          </span>
        </button>
      )}

      <span className="pointer-events-none absolute bottom-3 right-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/55">
        {muted ? <VolumeX className="h-3.5 w-3.5 text-white" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5 text-white" aria-hidden="true" />}
      </span>

      {mounted && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/20">
          <span className="block h-full bg-white transition-[width] duration-200 ease-linear" style={{ width: `${progress * 100}%` }} />
        </span>
      )}
    </div>
  );
}
