// ---------------------------------------------------------------------------
// The library's Stories, worked out from the posts: one story per topic,
// made of that topic's videos in feed order (a carousel gives its video
// slides). Pure functions, no React; StoryViewer plays them and the story
// circles in LibraryFeed open them.
//
// Videos only, on purpose (Marcel, 2026-11-30: "an actual video rather than
// a photo"). The cards, carousels and screenshots stay in the feed.
// ---------------------------------------------------------------------------
import type { LibraryPost, LibraryTopic, VideoMedia } from '@/lib/education-library';
import { posterOf } from './util';

export interface StoryItem {
  /** Unique across the stories: the post id, plus the slide for a carousel. */
  key: string;
  post: LibraryPost;
  /** Which slide of a carousel it is; 0 for a video post. */
  slide: number;
  video: VideoMedia;
}

export interface TopicStory {
  topic: LibraryTopic;
  items: StoryItem[];
}

/** Where the player is: which topic's story, and which video in it. */
export interface StoryPos {
  t: number;
  i: number;
}

/** A post's videos with their slide numbers: one for a reel, any number for a carousel. */
export function videosOf(post: LibraryPost): { video: VideoMedia; slide: number }[] {
  const slides = post.media.kind === 'carousel' ? post.media.slides : [post.media];
  return slides.flatMap((s, slide) => (s.kind === 'video' ? [{ video: s, slide }] : []));
}

/** Every topic with a video, in the topics' order. */
export function buildStories(topics: LibraryTopic[], posts: LibraryPost[]): TopicStory[] {
  return topics
    .map((topic) => ({
      topic,
      items: posts
        .filter((p) => p.topic === topic.id)
        .flatMap((post) =>
          videosOf(post).map(({ video, slide }) => ({
            key: post.media.kind === 'carousel' ? `${post.id}-${slide}` : post.id,
            post,
            slide,
            video,
          })),
        ),
    }))
    .filter((s) => s.items.length > 0);
}

/** The place in the stories of one post's video (and slide), for "watch full screen". */
export function storyPosOf(stories: TopicStory[], postId: string, slide = 0): StoryPos | null {
  for (let t = 0; t < stories.length; t++) {
    const exact = stories[t].items.findIndex((x) => x.post.id === postId && x.slide === slide);
    const i = exact >= 0 ? exact : stories[t].items.findIndex((x) => x.post.id === postId);
    if (i >= 0) return { t, i };
  }
  return null;
}

/** The video in a topic's circle: its preview post's first video. */
export function previewOf(topic: LibraryTopic, posts: LibraryPost[]): VideoMedia | null {
  const post = posts.find((p) => p.id === topic.preview);
  return post ? videosOf(post)[0]?.video ?? null : null;
}

/**
 * A story circle's moving picture: 2.5 s of the video from its poster frame,
 * as an animated WebP from Mux. 160 px wide (a 62 px circle, zoomed in on
 * the face, at 2x) and 8 fps keeps all eight to about 1.5 MB, fetched only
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
