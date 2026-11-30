'use client';

// ---------------------------------------------------------------------------
// The Mux player inside one library post. Loaded with next/dynamic by
// FeedVideo, so mux-player is not in the page's first download, and mounted
// only while its post is near the screen, so a 40-post feed never holds more
// than two or three players at once.
//
// FeedVideo decides WHETHER it plays and whether it is muted; this file only
// does what it is told and reports back: seconds actually watched (for the
// "seen" tick) and how far through it is (for the reel's progress line).
//
// Every video is a reel: no controls, and it loops. A chapter of a longer
// clip (start/end) loops inside its chapter, so Daniela's math answer never
// runs on into her next point.
// ---------------------------------------------------------------------------
import { useEffect, useRef } from 'react';
import MuxPlayer, { type MuxCSSProperties } from '@mux/mux-player-react';

export interface FeedPlayerProps {
  playbackId: string;
  title: string;
  poster: string;
  start?: number;
  end?: number;
  playing: boolean;
  muted: boolean;
  /** Bump to send the video back to its start (first time the sound goes on). */
  restartToken: number;
  /** Seconds of real playback since the last report. */
  onWatched: (delta: number) => void;
  /** Unmuted playback was refused by the browser; it is now playing muted. */
  onBlocked: () => void;
  /** 0–1 through the clip (or the chapter). */
  onProgress: (fraction: number) => void;
}

type PlayerEl = HTMLVideoElement;

export default function FeedPlayer({
  playbackId,
  title,
  poster,
  start,
  end,
  playing,
  muted,
  restartToken,
  onWatched,
  onBlocked,
  onProgress,
}: FeedPlayerProps) {
  const ref = useRef<PlayerEl | null>(null);
  const last = useRef<number | null>(null);
  const want = useRef({ playing, muted });
  want.current = { playing, muted };

  const apply = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = want.current.muted;
    if (!want.current.playing) {
      el.pause();
      return;
    }
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Sound without a tap the browser counts: play muted and say so.
        if (!el.muted) {
          el.muted = true;
          onBlocked();
          el.play().catch(() => {});
        }
      });
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(apply, [playing, muted]);

  useEffect(() => {
    const el = ref.current;
    if (!el || restartToken === 0) return;
    el.currentTime = start ?? 0;
    last.current = null;
    apply();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartToken]);

  const handleTime = () => {
    const el = ref.current;
    if (!el) return;
    const t = el.currentTime;
    if (end !== undefined && t >= end) {
      el.currentTime = start ?? 0;
      last.current = null;
      return;
    }
    if (last.current !== null && !el.paused) {
      const d = t - last.current;
      if (d > 0 && d < 1.5) onWatched(d);
    }
    last.current = t;
    const from = start ?? 0;
    const to = end ?? (Number.isFinite(el.duration) ? el.duration : 0);
    if (to > from) onProgress(Math.min(1, Math.max(0, (t - from) / (to - from))));
  };

  return (
    <MuxPlayer
      ref={(el) => {
        ref.current = el as unknown as PlayerEl | null;
      }}
      playbackId={playbackId}
      metadata={{ video_title: title }}
      streamType="on-demand"
      poster={poster}
      startTime={start}
      playsInline
      // Captions are burned into every one of these; two sets on screen is what #46 fixed.
      defaultHiddenCaptions
      accentColor="#22d3ee"
      loop={end === undefined}
      muted={muted}
      // No hotkeys prop: this mux-player version throws when it is set.
      nohotkeys
      onLoadedMetadata={apply}
      onTimeUpdate={handleTime}
      style={
        {
          height: '100%',
          width: '100%',
          '--media-object-fit': 'cover',
          '--captions-button': 'none',
          '--controls': 'none',
        } as MuxCSSProperties
      }
    />
  );
}
