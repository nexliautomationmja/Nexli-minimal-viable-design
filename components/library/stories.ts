// ---------------------------------------------------------------------------
// The library's Stories, worked out from the posts: one story per circle
// (STORIES in lib/education-library). First its lead posts, whole: every
// slide of a carousel, cards included (Marcel, 2026-12-01: the price circle
// opens on the price carousel, What you get on the system carousel). Then
// the VIDEOS of its topics, in feed order (Marcel, 2026-11-30: "an actual
// video rather than a photo"); the rest of their cards stay in the feed.
// Pure functions, no React; StoryViewer plays them and the story circles in
// LibraryFeed open them.
// ---------------------------------------------------------------------------
import type { LibraryPost, LibraryStory, Slide, VideoMedia } from '@/lib/education-library';
import { posterOf } from './util';

export interface StoryItem {
  /** Unique across the stories: the post id, plus the slide for a carousel. */
  key: string;
  post: LibraryPost;
  /** Which slide of a carousel it is; 0 for a single post. */
  slide: number;
  /** A video plays to its end; a card shows for a few seconds (StoryViewer). */
  media: Slide;
}

/** The item's video, or null for a card. */
export const videoOf = (x: StoryItem): VideoMedia | null => (x.media.kind === 'video' ? x.media : null);

export interface CircleStory {
  circle: LibraryStory;
  items: StoryItem[];
}

/** Where the player is: which circle's story, and which video in it. */
export interface StoryPos {
  t: number;
  i: number;
}

/** Every slide of a post with its number: one for a single post, all of a carousel's. */
export function slidesOf(post: LibraryPost): { media: Slide; slide: number }[] {
  const slides = post.media.kind === 'carousel' ? post.media.slides : [post.media];
  return slides.map((media, slide) => ({ media, slide }));
}

/** A post's videos with their slide numbers: one for a reel, any number for a carousel. */
export function videosOf(post: LibraryPost): { video: VideoMedia; slide: number }[] {
  return slidesOf(post).flatMap(({ media, slide }) => (media.kind === 'video' ? [{ video: media, slide }] : []));
}

const itemOf = (post: LibraryPost, media: Slide, slide: number): StoryItem => ({
  key: post.media.kind === 'carousel' ? `${post.id}-${slide}` : post.id,
  post,
  slide,
  media,
});

/** A circle's posts, for its "All posts" view: its lead posts, then its topics' posts in feed order. */
export function postsOfStory(circle: LibraryStory, posts: LibraryPost[]): LibraryPost[] {
  const lead = (circle.lead ?? []).map((id) => posts.find((p) => p.id === id)).filter((p): p is LibraryPost => !!p);
  const rest = posts.filter((p) => circle.topics.includes(p.topic) && !lead.includes(p));
  return [...lead, ...rest];
}

/** Every circle with something to show, in STORIES order: its lead posts whole, then its topics' videos. */
export function buildStories(circles: LibraryStory[], posts: LibraryPost[]): CircleStory[] {
  return circles
    .map((circle) => {
      const lead = (circle.lead ?? []).map((id) => posts.find((p) => p.id === id)).filter((p): p is LibraryPost => !!p);
      const rest = posts.filter((p) => circle.topics.includes(p.topic) && !lead.includes(p));
      return {
        circle,
        items: [
          ...lead.flatMap((post) => slidesOf(post).map(({ media, slide }) => itemOf(post, media, slide))),
          ...rest.flatMap((post) => videosOf(post).map(({ video, slide }) => itemOf(post, video, slide))),
        ],
      };
    })
    .filter((s) => s.items.length > 0);
}

/** The place in the stories of one post's video (and slide), for "watch full screen". */
export function storyPosOf(stories: CircleStory[], postId: string, slide = 0): StoryPos | null {
  for (let t = 0; t < stories.length; t++) {
    const exact = stories[t].items.findIndex((x) => x.post.id === postId && x.slide === slide);
    const i = exact >= 0 ? exact : stories[t].items.findIndex((x) => x.post.id === postId);
    if (i >= 0) return { t, i };
  }
  return null;
}

/** The video in a circle: its preview post's first video. */
export function previewOf(circle: LibraryStory, posts: LibraryPost[]): VideoMedia | null {
  const post = posts.find((p) => p.id === circle.preview);
  return post ? videosOf(post)[0]?.video ?? null : null;
}

/**
 * A story circle's moving picture: 2.5 s of the video from its poster frame,
 * as an animated WebP from Mux. 160 px wide (a 62 px circle, zoomed in on
 * the face, at 2x) and 8 fps keeps all four well under 1 MB, fetched only
 * after the page has loaded.
 */
export function animatedOf(v: VideoMedia): string {
  const from = Math.max(v.start ?? 0, v.posterTime);
  return `https://image.mux.com/${v.playbackId}/animated.webp?start=${from}&end=${from + 2.5}&width=160&fps=8`;
}

/**
 * A story circle's crop: in on the face, past the reel's headline box at the
 * top and the burned-in captions lower down. animatedOf asks Mux for 160px,
 * so the zoom stays sharp on a 2x screen.
 */
export const CIRCLE_CROP = { objectPosition: '50% 30%', transform: 'scale(1.32)', transformOrigin: '50% 33%' } as const;

/** The circle's still: the same frame, for reduced motion and until the page has loaded. */
export const stillOf = (v: VideoMedia) => posterOf(v, 200);
