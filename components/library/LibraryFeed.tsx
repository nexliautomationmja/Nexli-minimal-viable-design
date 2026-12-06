'use client';

// ---------------------------------------------------------------------------
// /educational-library: the feed, its story circles and the call-prep
// checklist. The posts and topics arrive as props from the page (a server
// component), so none of lib/education-library's sources ship to the client.
//
// THE ORDER follows the prospect's questions (order.ts): the questions of
// the VSL they booked from first, then every buyer's, then the rest. The VSL
// arrives as ?angle= from the booking page and is remembered here, so a
// later visit without it keeps the same order.
//
// THE CHECKLIST is the point of the page: their VSL's questions and every
// buyer's, each ticked once its essential answer has been seen. A prospect
// who reaches 100% has had every question on their list answered, which is
// what turns the call into "when do we start".
//
// WHAT IS REMEMBERED, AND WHERE: seen, liked and saved posts, in this
// browser only (localStorage, wrapped so a private window still works).
// The page fires one ViewContent like the booking page does. The one thing
// sent anywhere is "Save" (Marcel, 2026-12-01): on their request, their
// link and their progress go to their GHL contact (/api/library/save-link),
// and a GHL workflow texts it to them.
//
// A KNOWN LEAD IS ALSO RECORDED on the server (use-library-sync, Marcel,
// 2026-12-01): someone who came from a booking email's resume link, or
// went through the qualifier here, has their opens, seen posts, ticked
// questions, call-prep % and link clicks stored for the portal. Their posts
// seen on other devices merge into this page. Anyone else: localStorage only.
//
// THE TOP (Marcel, 2026-12-01): a short greeting ("start with this video",
// then accept the invite or reply CONFIRM), the welcome video, the four
// story circles, the call-prep card with a green shimmer so nobody misses
// it, then the rest of FEED_LEAD: the ad-spend scenarios (best case,
// average and below average at the budget they pick), the price carousel
// (linking to the full pricing on /booking-confirmed-b), the system
// carousel (What you get),
// the ads carousel (four AI avatars' ads, then Jasmine's), "Cold ads don't
// work unless you do this", Daniela on the AI avatars and the avatar
// carousel.
// The video comes first so it is what they watch.
//
// THE STORY CIRCLES (STORIES: Start here, The price, The AI avatars, What
// you get) play their videos in the Stories player (StoryViewer), full
// screen on a phone and as a card on a desktop. Each circle shows a moving
// clip, swapped in once the page has loaded so the feed's own first video
// comes first.
//
// LINKS INTO IT: ?name=Dana greets them; ?angle=agency orders it for that
// VSL; ?topic=price opens on one topic; #p-<post id> scrolls to one post
// (the share button copies that link) and #q-<question id> to a question;
// ?s= carries the posts they've seen from a saved link (util.seenToParam).
// ?play=<post id> opens that post's video in the Stories player (the booked
// objection emails link to it through the resume link's &play=).
// ?story= is the open player's own history entry; a page loaded with it
// (a reload while watching) just drops it.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUp, BarChart3, Bookmark, Calculator, Check, ChevronLeft, ChevronRight, MessageCircle, Sparkles, UserRound, X } from 'lucide-react';
import type { LibraryPost, LibraryQuestion, LibraryStory, LibraryTopic, QuestionGroup, TopicId } from '@/lib/education-library';
import { ANGLE_PARAM, ROAS_BONUS_PARAM, isVslAngle, type VslAngle } from '@/lib/advisory-config';
import { BOOKED_PARAM } from '@/lib/demo-config';
import { trackMetaEvent } from '@/lib/meta-events';
import { FeedProvider } from './feed-context';
import PostCard from './PostCard';
import { NexliMark } from './Cards';
import { GRADIENT_TEXT, seenFromParam, seenToParam } from './util';
import { libraryLayout, type ChecklistItem, type FeedQuestion } from './order';
import { GroupHeader, QuestionHeader, ROLE_LABEL, SectionHeader } from './QuestionHeader';
import StoryViewer, { type StoryClose } from './StoryViewer';
import SaveSheet from './SaveSheet';
import { useLibrarySync } from './use-library-sync';
import { CIRCLE_CROP, animatedOf, buildStories, postsOfStory, previewOf, stillOf, storyPosOf, videosOf, type CircleStory, type StoryPos } from './stories';

const STORE_KEY = 'nexli-library:v1';
/** Everything, the saved posts, one topic's posts, or one story circle's (story:<id>). */
type Filter = 'all' | 'saved' | TopicId | `story:${string}`;
interface Store {
  seen: string[];
  liked: string[];
  saved: string[];
  /** The VSL they booked from, once a link has said so. */
  angle: VslAngle | null;
  /** Their booking came with the ROAS calculator (?roas=1), once a link has said so. */
  roas: boolean;
  /** They've had their link texted (Save), so Save stops calling for attention. */
  linkSent: boolean;
}
const EMPTY: Store = { seen: [], liked: [], saved: [], angle: null, roas: false, linkSent: false };

function load(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    const arr = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);
    return { seen: arr(raw.seen), liked: arr(raw.liked), saved: arr(raw.saved), angle: isVslAngle(raw.angle) ? raw.angle : null, roas: raw.roas === true, linkSent: raw.linkSent === true };
  } catch {
    return EMPTY;
  }
}

/** The green of the VSLs' "Campaigns built and run on Meta" chip (CHIP_GREEN in VslFunnel). */
const CHIP_GREEN = '#A3E635';

interface FeedProps {
  topics: LibraryTopic[];
  /** The story circles (STORIES). */
  circles: LibraryStory[];
  /** The top of the feed, the same for everyone (FEED_LEAD). */
  lead: string[];
  posts: LibraryPost[];
  groups: QuestionGroup[];
  questions: LibraryQuestion[];
}

const TOOLS = [
  { href: '/roas-calculator', label: 'ROAS calculator', sub: 'Your cost per call, clients and ROAS', Icon: Calculator },
  { href: '/math', label: 'See the Math', sub: 'Three scenarios, worked out', Icon: BarChart3 },
  { href: '/candor', label: 'Ask Daniela', sub: 'Our AI assistant, for anything else', Icon: MessageCircle },
  { href: '/ai-avatars', label: 'AI avatar library', sub: 'The faces we cast your ads from', Icon: UserRound },
];

/** "3 questions · about 6 min", under a group's title: what this part of the feed asks of them. */
function groupMeta(questions: FeedQuestion[]): string {
  const n = questions.length;
  const seconds = questions.flatMap((q) => q.posts).reduce((sum, p) => sum + videosOf(p).reduce((m, x) => m + x.video.seconds, 0), 0);
  const minutes = Math.max(1, Math.round(seconds / 60));
  return `${n} question${n === 1 ? '' : 's'}${seconds ? ` · about ${minutes} min` : ''}`;
}

function Ring({ pct, size = 36 }: { pct: number; size?: number }) {
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={pct >= 1 ? '#34d399' : 'url(#lib-ring)'}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <defs>
        <linearGradient id="lib-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function LibraryFeed(props: FeedProps) {
  return (
    <FeedProvider>
      <Feed {...props} />
    </FeedProvider>
  );
}

function Feed({ topics, circles: circleDefs, lead, posts, groups, questions }: FeedProps) {
  const params = useSearchParams();
  const firstName = (params.get('name') || '').trim().split(/\s+/)[0].slice(0, 40);
  const urlAngle = params.get(ANGLE_PARAM);
  // Every booking lands here (Marcel, 2026-12-01). ?booked=1 comes with the
  // redirect straight after booking, so the page confirms it; ?roas=1 with a
  // booking that includes the ROAS calculator (vslIncludesRoasCalculator).
  const justBooked = params.get(BOOKED_PARAM) === '1';
  const urlRoas = params.get(ROAS_BONUS_PARAM) === '1';
  const [store, setStore] = useState<Store>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // The Stories player: the stories it plays (the circles, or one post's
  // own when it is in none of them) and where it opens.
  const [viewer, setViewer] = useState<{ stories: CircleStory[]; start: StoryPos } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  // The circles' moving clips, swapped in after the page has loaded.
  const [motion, setMotion] = useState(false);
  const [row, setRow] = useState({ left: false, right: true });
  const feedTop = useRef<HTMLDivElement>(null);
  const circles = useRef<HTMLUListElement>(null);

  const topicById = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);
  const stories = useMemo(() => buildStories(circleDefs, posts), [circleDefs, posts]);
  const seen = useMemo(() => new Set(store.seen), [store.seen]);
  const liked = useMemo(() => new Set(store.liked), [store.liked]);
  const saved = useMemo(() => new Set(store.saved), [store.saved]);

  // Load what this browser remembers, then honour ?angle=, ?roas=, ?s=,
  // ?topic= and #p-<id> / #q-<id>. An angle in the link wins over a
  // remembered one; posts seen in a saved link (?s=) join the ones seen here.
  useEffect(() => {
    const stored = load();
    const fromLink = seenFromParam(params.get('s') || '', posts.map((p) => p.id));
    setStore({
      ...stored,
      angle: isVslAngle(urlAngle) ? urlAngle : stored.angle,
      roas: stored.roas || urlRoas,
      seen: [...stored.seen, ...fromLink.filter((id) => !stored.seen.includes(id))],
    });
    setLoaded(true);
    if (params.has('s')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('s');
      window.history.replaceState(null, '', url);
    }
    const t = params.get('topic');
    if (t && topics.some((x) => x.id === t)) setFilter(t as TopicId);
    if (params.has('story')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('story');
      window.history.replaceState(null, '', url);
    }
    const hash = window.location.hash;
    if (hash.startsWith('#p-') || hash.startsWith('#q-')) {
      setFilter('all');
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 250);
    }
    // ?play=<post id>, from the booked objection emails (through the resume
    // link): that post's video opens in the Stories player. A post without
    // one (the price carousel) is scrolled to instead.
    const play = params.get('play');
    if (play) {
      const url = new URL(window.location.href);
      url.searchParams.delete('play');
      window.history.replaceState(null, '', url);
      const post = posts.find((p) => p.id === play);
      if (post) {
        setFilter('all');
        // A carousel's playSlide when it has one (email 11 opens on
        // Jasmine's ad, the last of the ads carousel), else its first video.
        const first = videosOf(post).find((v) => v.slide === post.playSlide) ?? videosOf(post)[0];
        if (first) watch(post.id, first.slide);
        else setTimeout(() => document.getElementById(`p-${post.id}`)?.scrollIntoView({ block: 'start' }), 250);
      }
    }
    trackMetaEvent('ViewContent', { content_name: 'Educational Library', content_category: 'Library' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The circles' clips wait for the page's own load, then a beat.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const go = () => {
      timer = setTimeout(() => setMotion(true), 400);
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => {
      window.removeEventListener('load', go);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Which ends of the circles' row have more circles past them.
  const measureRow = useCallback(() => {
    const el = circles.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setRow((r) => (r.left === left && r.right === right ? r : { left, right }));
  }, []);
  useEffect(() => {
    measureRow();
    window.addEventListener('resize', measureRow);
    return () => window.removeEventListener('resize', measureRow);
  }, [measureRow]);
  const scrollRow = (dir: 1 | -1) => {
    const el = circles.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      /* private window: the ticks just won't outlast the visit */
    }
  }, [store, loaded]);

  const markSeen = useCallback((id: string) => setStore((s) => (s.seen.includes(id) ? s : { ...s, seen: [...s.seen, id] })), []);

  // A known lead's activity, to the server; their other devices' seen posts, back.
  useLibrarySync({
    loaded,
    seen: store.seen,
    angle: store.angle,
    onRemote: (r) =>
      setStore((s) => {
        const more = r.seen.filter((id) => !s.seen.includes(id));
        const angle = s.angle ?? r.angle;
        return more.length || angle !== s.angle ? { ...s, seen: [...s.seen, ...more], angle } : s;
      }),
  });
  const toggle = (key: 'liked' | 'saved', id: string) =>
    setStore((s) => ({ ...s, [key]: s[key].includes(id) ? s[key].filter((x) => x !== id) : [...s[key], id] }));

  // Before the store loads, the link's angle; after, the store's (which the
  // link's has already overwritten), so a reload without ?angle= keeps it.
  const angle: VslAngle | null = loaded ? store.angle : isVslAngle(urlAngle) ? urlAngle : null;
  const showRoas = urlRoas || store.roas;
  // Save calls for attention until their link has been texted once.
  const nudgeSave = !store.linkSent;
  const { sections, checklist: items } = useMemo(() => libraryLayout(angle, groups, questions, posts, lead), [angle, groups, questions, posts, lead]);
  // The welcome (the lead's first post) sits above the circles in the whole feed.
  const startSection = sections.find((s) => s.kind === 'start');
  const heroPost = filter === 'all' && startSection?.kind === 'start' ? startSection.blocks[0]?.posts[0] : undefined;

  // Per story circle: how many of its videos' posts have been seen.
  // Per question on the checklist: whether its essential answer has.
  const progress = useMemo(() => {
    const byCircle = new Map<string, { total: number; seen: number }>();
    for (const st of stories) {
      const ids = [...new Set(st.items.map((x) => x.post.id))];
      byCircle.set(st.circle.id, { total: ids.length, seen: ids.filter((id) => seen.has(id)).length });
    }
    const done = items.filter((i) => seen.has(i.essential)).length;
    return { byCircle, done, total: items.length, pct: items.length ? done / items.length : 0 };
  }, [stories, items, seen]);
  const answered = (q: LibraryQuestion) => q.answers.length > 0 && seen.has(q.answers[0]);

  const visible = useMemo(() => {
    if (filter === 'all') return posts;
    if (filter === 'saved') return posts.filter((p) => saved.has(p.id));
    const c = filter.startsWith('story:') ? circleDefs.find((x) => `story:${x.id}` === filter) : null;
    if (c) return postsOfStory(c, posts);
    return posts.filter((p) => p.topic === filter);
  }, [filter, posts, saved, circleDefs]);

  const choose = (f: Filter) => {
    setFilter((cur) => (cur === f && f !== 'all' ? 'all' : f));
    setSheet(false);
    requestAnimationFrame(() => {
      const el = feedTop.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // The Stories player: from a circle, or from a video's expand button. A
  // video in none of the four circles (Trust, the math, the call) plays as
  // a story of its own post, under its topic's name.
  const watch = (postId: string, slide: number) => {
    const at = storyPosOf(stories, postId, slide);
    if (at) return setViewer({ stories, start: at });
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const own: CircleStory = {
      circle: { id: `topic-${post.topic}`, label: topicById.get(post.topic)!.label, preview: post.id, topics: [] },
      items: videosOf(post).map(({ video, slide: n }) => ({ key: `${post.id}-${n}`, post, slide: n, media: video })),
    };
    const i = Math.max(0, own.items.findIndex((x) => x.slide === slide));
    if (own.items.length) setViewer({ stories: [own], start: { t: 0, i } });
  };
  const closeStory = (how: StoryClose) => {
    setViewer(null);
    if (how.story?.startsWith('topic-')) choose(how.story.slice('topic-'.length) as TopicId);
    else if (how.story) choose(`story:${how.story}`);
    else if (how.goTo) {
      const id = `p-${how.goTo}`;
      setFilter('all');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  };

  // A question on the checklist: back to the whole feed, then to it.
  const goTo = (item: ChecklistItem) => {
    setFilter('all');
    setSheet(false);
    setTimeout(() => document.getElementById(item.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const share = async (p: LibraryPost) => {
    const url = `${window.location.origin}/educational-library#p-${p.id}`;
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: 'Nexli library', url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast('Link copied');
    } catch {
      setToast(url);
    }
    setTimeout(() => setToast(null), 2200);
  };

  // What's showing when it isn't everything, and what comes after it: a
  // topic's posts, then the next topic's; a circle's, then the next circle's.
  const topicIndex = topics.findIndex((t) => t.id === filter);
  const circleIndex = circleDefs.findIndex((c) => `story:${c.id}` === filter);
  const current: { label: string; sub: string } | null =
    topicIndex >= 0
      ? { label: topics[topicIndex].label, sub: `“${topics[topicIndex].question}” · ${visible.length} posts` }
      : circleIndex >= 0
        ? { label: circleDefs[circleIndex].label, sub: `${visible.length} posts` }
        : null;
  const next: { label: string; filter: Filter } | null =
    topicIndex >= 0 && topics[topicIndex + 1]
      ? { label: topics[topicIndex + 1].label, filter: topics[topicIndex + 1].id }
      : circleIndex >= 0 && circleDefs[circleIndex + 1]
        ? { label: circleDefs[circleIndex + 1].label, filter: `story:${circleDefs[circleIndex + 1].id}` }
        : null;
  const remaining = items.filter((i) => !seen.has(i.essential));
  const pctLabel = `${Math.round(progress.pct * 100)}%`;
  const ownGroup = angle ? groups.find((g) => g.id === angle) : undefined;
  const rowMask = `linear-gradient(90deg, ${row.left ? 'transparent 0, #000 10%' : '#000 0'}, ${row.right ? '#000 86%, transparent 100%' : '#000 100%'})`;
  const roleOf = (g: QuestionGroup) => (g.id === 'shared' ? 'shared' : ownGroup && g.id === ownGroup.id ? 'own' : 'other');
  // The checklist in the feed's order: the questions the top of the feed
  // answers first, under "Start here", then the groups.
  const leadItems = lead.map((id) => items.find((i) => i.essential === id)).filter((i): i is ChecklistItem => !!i);
  const inGroups = items.filter((i) => !leadItems.includes(i));
  const listGroups = groups.filter((g) => inGroups.some((i) => i.group.id === g.id)).sort((a, b) => {
    const rank = { own: 0, shared: 1, other: 2 } as const;
    return rank[roleOf(a)] - rank[roleOf(b)];
  });

  const renderPost = (p: LibraryPost) => (
    <PostCard
      key={p.id}
      post={p}
      topic={topicById.get(p.topic)!}
      state={{ seen: seen.has(p.id), liked: liked.has(p.id), saved: saved.has(p.id) }}
      markSeen={markSeen}
      onLike={() => toggle('liked', p.id)}
      onSave={() => toggle('saved', p.id)}
      onShare={() => share(p)}
      onTopic={() => choose(p.topic)}
      onWatch={(slide) => watch(p.id, slide)}
    />
  );

  const checklist = (
    <div>
      <div className="flex items-center gap-3">
        <span className="relative inline-flex">
          <Ring pct={progress.pct} size={48} />
          <span className="absolute inset-0 flex items-center justify-center text-[12px] font-black tabular-nums text-white">{pctLabel}</span>
        </span>
        <div className="leading-tight">
          <span className="block text-[15px] font-black text-white">Your call prep</span>
          <span className="block text-[12.5px] text-white/55">
            {progress.done} of {progress.total} questions answered · tap one to watch its answer
          </span>
        </div>
      </div>
      {progress.pct >= 1 && (
        <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] p-3.5">
          <span className="block text-[14px] font-black text-emerald-300">You’re ready for your call.</span>
          <span className="mt-1 block text-[13px] leading-relaxed text-white/70">
            Every question on your list has its answer. On the call, the only question left is when you’d like to start.
          </span>
        </div>
      )}
      {[
        ...(leadItems.length ? [{ key: 'lead', label: 'Start here', list: leadItems }] : []),
        ...listGroups.map((g) => ({ key: g.id, label: ROLE_LABEL[roleOf(g)], list: inGroups.filter((i) => i.group.id === g.id) })),
      ].map(({ key, label, list }) => (
        <div key={key} className="mt-4">
          <span className="block px-2 text-[11px] font-black uppercase tracking-[0.16em] text-white/40">{label}</span>
          <ul className="mt-1 space-y-0.5">
            {list.map((i) => {
              const done = seen.has(i.essential);
              return (
                <li key={i.question.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.05]"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        done ? 'border-emerald-400 bg-emerald-400 text-[#04130d]' : 'border-white/25 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span className={`line-clamp-2 min-w-0 flex-1 text-[13px] font-bold leading-snug ${done ? 'text-white/55' : 'text-white'}`}>
                      {i.question.text}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/30" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  const tools = (
    <div>
      <span className="block text-[12px] font-black uppercase tracking-[0.16em] text-white/40">Tools</span>
      <ul className="mt-2 space-y-1">
        {TOOLS.map(({ href, label, sub, Icon }) => (
          <li key={href}>
            <Link href={href} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.05]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563eb]/30 to-[#06b6d4]/20">
                <Icon className="h-[18px] w-[18px] text-cyan-300" aria-hidden="true" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-[13.5px] font-bold text-white">{label}</span>
                <span className="block truncate text-[12px] text-white/45">{sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white" style={{ colorScheme: 'dark' }}>
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1000px] items-center justify-between px-4">
          <button type="button" onClick={() => choose('all')} className="flex items-center gap-2" aria-label="Nexli library, all posts">
            <NexliMark className="h-7 w-7" />
            <span className="text-[19px] font-black tracking-tighter text-white">NEXLI</span>
            <span className="ml-0.5 rounded-md border border-white/15 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">Library</span>
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSheet(true)}
              className="relative flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-white/[0.06] lg:hidden"
              aria-label={`Your call prep: ${pctLabel}`}
            >
              <span className="relative inline-flex">
                <Ring pct={progress.pct} size={32} />
                <span className="absolute inset-0 flex items-center justify-center text-[9.5px] font-black tabular-nums">{Math.round(progress.pct * 100)}</span>
              </span>
              <span className="text-[13px] font-bold text-white/85">Call prep</span>
            </button>
            {/* Save: text me my link (Marcel, 2026-12-01). The saved posts
                are inside it. Until they've saved once it wears the same
                green shimmer as the call prep, with the arrow and the line
                under the bar pointing at it. */}
            <button
              type="button"
              onClick={() => setSaveOpen(true)}
              aria-haspopup="dialog"
              className={`relative rounded-full text-[13px] font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                nudgeSave ? 'p-[1.5px] shadow-[0_0_18px_-4px_rgba(163,230,53,0.6)]' : ''
              }`}
            >
              {nudgeSave && (
                <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
                  <span
                    className="absolute inset-[-150%] animate-[shimmer_5s_linear_infinite] motion-reduce:animate-none"
                    style={{ background: 'conic-gradient(from 0deg at 50% 50%, #bef264, #3f6212, #bef264, #3f6212, #bef264)' }}
                  />
                </span>
              )}
              <span
                className={`relative z-10 flex items-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-3 transition-colors ${
                  nudgeSave ? '' : 'border border-white/15 hover:bg-white/[0.06]'
                }`}
                style={nudgeSave ? { background: 'linear-gradient(rgba(163,230,53,0.12), rgba(163,230,53,0.12)), #020617' } : undefined}
              >
                <Bookmark className={`h-4 w-4 ${saved.size ? 'fill-white' : ''}`} style={nudgeSave ? { color: CHIP_GREEN } : undefined} aria-hidden="true" />
                Save
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* The arrow up to Save, and why (Marcel, 2026-12-01: "save this
          progress so you know you have this", framed as an easy way to keep
          going). Lined up under the bar's Save at every width, and part of
          the page, so it scrolls away. Gone once they've saved. */}
      {nudgeSave && (
        <div className="mx-auto flex max-w-[1000px] flex-col items-end px-4 pt-1.5">
          <style>{'@keyframes lib-nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}'}</style>
          <span className="flex w-[78px] justify-center" aria-hidden="true">
            <ArrowUp className="h-5 w-5 animate-[lib-nudge_1.4s_ease-in-out_infinite] motion-reduce:animate-none" strokeWidth={3} style={{ color: CHIP_GREEN }} />
          </span>
          <button
            type="button"
            onClick={() => setSaveOpen(true)}
            className="mt-0.5 max-w-[340px] rounded-xl border border-lime-300/30 bg-lime-300/[0.07] px-3 py-2 text-left text-[13px] leading-snug text-white/70 transition-colors hover:bg-lime-300/[0.11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"
          >
            <span className="font-bold" style={{ color: CHIP_GREEN }}>
              Save your progress.
            </span>{' '}
            We’ll text you your link, so everything you need to know about us is one tap away, right up to your call.
          </button>
        </div>
      )}

      <div className="mx-auto flex max-w-[1000px] justify-center gap-10 lg:px-4">
        <main className="w-full max-w-[470px] pb-24">
          {/* Greeting */}
          <section className="px-4 pb-1 pt-6">
            {justBooked ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 py-1 pl-1.5 pr-3 text-[12px] font-black uppercase tracking-[0.14em] text-emerald-300">
                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-emerald-400 text-[#020617]">
                  <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                </span>
                Your call is booked
              </span>
            ) : (
              <span className="block text-[12px] font-black uppercase tracking-[0.18em] text-cyan-300">The Nexli library</span>
            )}
            {/* Short on purpose (Marcel, 2026-12-01): the welcome video comes
                straight after, so it is what they see and watch first. The
                one instruction that can't wait stays: hold the time. */}
            <h1 className="mt-2 text-[24px] font-black leading-[1.1] tracking-tight sm:text-[28px]" style={{ color: '#fff' }}>
              {firstName ? `${firstName}, start ` : 'Start '}
              <span className={GRADIENT_TEXT}>with this video.</span>
            </h1>
            <span className="mt-1.5 block text-[14px] leading-snug text-white/65">
              Then <span className="font-bold text-white">accept the calendar invite</span>, or reply <span className="font-bold text-white">CONFIRM</span> to our
              text. That holds your time.
            </span>
          </section>

          {/* The welcome, first on the page, before the circles and the call
              prep, so nothing pulls them away from it. Only in the whole
              feed: a topic's or a circle's posts start straight away. */}
          {heroPost && <div className="pt-2 sm:pt-3">{renderPost(heroPost)}</div>}

          {/* Stories: one circle per topic, each playing a clip of it */}
          <nav aria-label="Stories" className="relative">
            <ul
              ref={circles}
              onScroll={measureRow}
              className="flex justify-between gap-3.5 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:justify-start [&::-webkit-scrollbar]:hidden"
              // Fades whichever end has more circles past it, so the row reads as "scroll for more".
              style={{ maskImage: rowMask, WebkitMaskImage: rowMask }}
            >
              {stories.map((s, n) => {
                const t = s.circle;
                const b = progress.byCircle.get(t.id)!;
                const done = b.total > 0 && b.seen >= b.total;
                const fresh = b.seen < b.total;
                const on = filter === `story:${t.id}`;
                const v = previewOf(t, posts);
                return (
                  <li key={t.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setViewer({ stories, start: { t: n, i: 0 } })}
                      className="group flex w-[72px] flex-col items-center gap-1.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                      aria-label={`Watch ${t.label}, ${s.items.length} video${s.items.length === 1 ? '' : 's'}`}
                    >
                      <span
                        className="relative rounded-full p-[2.5px] transition-transform duration-200 group-hover:scale-[1.05] group-active:scale-95"
                        style={{ background: fresh ? 'conic-gradient(from 210deg, #2563eb, #22d3ee, #60a5fa, #2563eb)' : 'rgba(255,255,255,0.2)' }}
                      >
                        <span className={`block h-[62px] w-[62px] overflow-hidden rounded-full border-[3px] ${on ? 'border-white' : 'border-[#020617]'} bg-[#0b1220]`}>
                          {v && (
                            // Still first (and for reduced motion); the moving clip once the page has loaded.
                            <picture key={motion ? 'moving' : 'still'}>
                              {motion && <source media="(prefers-reduced-motion: no-preference)" srcSet={animatedOf(v)} type="image/webp" />}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={stillOf(v)} alt="" className="h-full w-full object-cover" style={CIRCLE_CROP} />
                            </picture>
                          )}
                        </span>
                        {done && (
                          <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#020617] bg-emerald-400 text-[#04130d]">
                            <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
                          </span>
                        )}
                      </span>
                      <span className={`w-full truncate text-center text-[11.5px] ${on ? 'font-bold text-white' : 'text-white/75'}`}>{t.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {/* A mouse can't swipe the row, so desktops get arrows. */}
            {row.left && (
              <button
                type="button"
                onClick={() => scrollRow(-1)}
                aria-label="Earlier stories"
                className="absolute left-1.5 top-[50px] hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 md:flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            {row.right && (
              <button
                type="button"
                onClick={() => scrollRow(1)}
                aria-label="More stories"
                className="absolute right-1.5 top-[50px] hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 md:flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </nav>

          {/* Phone: the call prep, under the stories. Until every question
              is answered it carries the VSLs' green shimmer (the "Campaigns
              built and run on Meta" chip), so nobody wonders what it is
              (Marcel, 2026-12-01). The light turns round the rim; the inside
              is opaque, or it would turn through the middle. */}
          <div className="px-4 pb-3 lg:hidden">
            {progress.pct >= 1 ? (
              <button
                type="button"
                onClick={() => setSheet(true)}
                className="flex w-full items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.07] p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              >
                <span className="relative inline-flex">
                  <Ring pct={1} size={40} />
                  <Check className="absolute inset-0 m-auto h-4 w-4 text-emerald-300" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[14px] font-bold text-emerald-300">You’re ready for your call</span>
                  <span className="block text-[12.5px] text-white/50">Everything else here is bonus</span>
                </span>
                <ChevronRight className="h-4 w-4 text-white/35" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSheet(true)}
                className="relative block w-full rounded-xl p-[1.5px] text-left shadow-[0_0_28px_-8px_rgba(163,230,53,0.55)] transition-transform active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
              >
                <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden="true">
                  <span
                    className="absolute inset-[-150%] animate-[shimmer_5s_linear_infinite] motion-reduce:animate-none"
                    style={{ background: 'conic-gradient(from 0deg at 50% 50%, #bef264, #3f6212, #bef264, #3f6212, #bef264)' }}
                  />
                </span>
                <span
                  className="relative z-10 flex items-center gap-3 rounded-[10.5px] p-3"
                  style={{ background: 'linear-gradient(rgba(163,230,53,0.09), rgba(163,230,53,0.09)), #020617' }}
                >
                  <span className="relative inline-flex">
                    <Ring pct={progress.pct} size={40} />
                    <span className="absolute inset-0 flex items-center justify-center text-[10.5px] font-black tabular-nums">{pctLabel}</span>
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[14px] font-bold text-white">
                      {progress.done} of {progress.total} questions answered
                    </span>
                    <span className="mt-0.5 block text-[12.5px] font-semibold" style={{ color: CHIP_GREEN }}>
                      Tap to see your questions
                    </span>
                  </span>
                  <span className="rounded-full px-2.5 py-1 text-[12px] font-black text-[#0b1a02]" style={{ background: CHIP_GREEN }}>
                    Call prep
                  </span>
                </span>
              </button>
            )}
          </div>

          {/* No ROAS card up here any more (Marcel, 2026-12-01): the calculator
              is the "roas-calculator" post, under the question it answers,
              and in the call prep's tools. */}
          {/* The line between the top of the page and the feed, on a phone. */}
          <div className="mt-1 border-b border-white/10 sm:hidden" />

          <div ref={feedTop} className="scroll-mt-14" />

          {/* What's showing, when it isn't everything */}
          {filter !== 'all' && (
            <div className="flex items-start gap-3 border-b border-white/10 px-4 py-3 sm:border-0">
              <button type="button" onClick={() => choose('all')} aria-label="Back to all posts" className="mt-0.5 rounded-full p-1 hover:bg-white/[0.06]">
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="leading-tight">
                <span className="block text-[16px] font-black">{current ? current.label : 'Saved'}</span>
                <span className="mt-0.5 block text-[13px] text-white/55">
                  {current ? current.sub : `${visible.length} saved post${visible.length === 1 ? '' : 's'}, in this browser`}
                </span>
              </div>
            </div>
          )}

          {filter === 'all' ? (
            // The whole feed, in the order of their questions.
            sections.map((s) => {
              if (s.kind === 'start') {
                // The lead, in runs: each run under the question it answers,
                // so they see which one they're on.
                return (
                  <div key="start" className="space-y-0 sm:space-y-5 sm:pt-2">
                    {s.blocks.map((b, i) => {
                      const ps = b.posts.filter((p) => p !== heroPost);
                      if (!ps.length) return null;
                      return b.question ? (
                        <div key={b.question.id}>
                          <QuestionHeader question={b.question} number={null} count={ps.length} done={answered(b.question)} />
                          <div className="space-y-0 sm:space-y-5">{ps.map(renderPost)}</div>
                        </div>
                      ) : (
                        <div key={`lead-${i}`} className="space-y-0 sm:space-y-5">
                          {ps.map(renderPost)}
                        </div>
                      );
                    })}
                  </div>
                );
              }
              if (s.kind === 'rest') {
                return (
                  <div key="rest">
                    <SectionHeader kicker="More from the library" sub="The rest of the system, topic by topic" />
                    <div className="space-y-0 sm:space-y-5 sm:pt-3">{s.posts.map(renderPost)}</div>
                  </div>
                );
              }
              return (
                <div key={s.group.id}>
                  <GroupHeader group={s.group} role={s.role} meta={groupMeta(s.questions)} />
                  {s.questions.map((fq) => (
                    <div key={fq.question.id}>
                      <QuestionHeader question={fq.question} number={fq.number} count={fq.posts.length} done={answered(fq.question)} />
                      <div className="space-y-0 sm:space-y-5">{fq.posts.map(renderPost)}</div>
                    </div>
                  ))}
                </div>
              );
            })
          ) : (
            <div className="space-y-0 sm:space-y-5 sm:pt-2">{visible.map(renderPost)}</div>
          )}

          {filter === 'saved' && visible.length === 0 && (
            <div className="px-6 py-16 text-center">
              <Bookmark className="mx-auto h-10 w-10 text-white/30" aria-hidden="true" />
              <span className="mt-3 block text-[15px] font-bold">Nothing saved yet</span>
              <span className="mt-1 block text-[13.5px] text-white/55">Tap the bookmark on any post to keep it here for the call.</span>
            </div>
          )}

          {/* The end of a topic: on to the next one */}
          {current && (
            <div className="px-4 py-10 text-center">
              {next ? (
                <button
                  type="button"
                  onClick={() => choose(next.filter)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] px-6 py-3 text-[14.5px] font-bold text-white shadow-lg shadow-cyan-500/20"
                >
                  Next: {next.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => choose('all')} className="text-[14px] font-bold text-cyan-300">
                  Back to all posts
                </button>
              )}
            </div>
          )}

          {/* The end of the feed */}
          {filter === 'all' && (
            <section className="px-6 py-14 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full p-[2.5px]" style={{ background: 'linear-gradient(135deg, #2563eb, #22d3ee)' }}>
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#020617]">
                  <Check className="h-8 w-8 text-cyan-300" strokeWidth={2.5} aria-hidden="true" />
                </span>
              </span>
              <h2 className="mt-4 text-[20px] font-black" style={{ color: '#fff' }}>
                You’re all caught up
              </h2>
              <span className="mx-auto mt-1.5 block max-w-sm text-[14px] leading-relaxed text-white/60">
                That’s everything we’d tell you on the call. Anything it didn’t answer, bring it, or ask Daniela now.
              </span>
              {remaining.length > 0 && (
                <div className="mx-auto mt-6 max-w-sm text-left">
                  <span className="block text-center text-[12px] font-black uppercase tracking-[0.16em] text-white/40">Still on your list</span>
                  <ul className="mt-2 space-y-1.5">
                    {remaining.map((i) => (
                      <li key={i.question.id}>
                        <button
                          type="button"
                          onClick={() => goTo(i)}
                          className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left text-[13.5px] font-bold leading-snug hover:bg-white/[0.06]"
                        >
                          {i.question.text}
                          <ChevronRight className="h-4 w-4 shrink-0 text-white/35" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Link
                href="/candor"
                target="_blank"
                rel="noopener"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] px-6 py-3 text-[14.5px] font-bold text-white shadow-lg shadow-cyan-500/20"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Ask Daniela
              </Link>
            </section>
          )}

          <footer className="px-6 pb-6 text-center text-[11.5px] leading-relaxed text-white/35">
            Every figure here is an example, not a promise, and Nexli makes no guarantees. Daniela and the avatars are AI-generated.
            <span className="mt-1.5 block">
              <Link href="/terms" className="underline-offset-2 hover:underline">
                Terms
              </Link>{' '}
              ·{' '}
              <Link href="/privacy" className="underline-offset-2 hover:underline">
                Privacy
              </Link>
            </span>
          </footer>
        </main>

        {/* Desktop: the checklist and the tools beside the feed */}
        <aside className="hidden w-[320px] shrink-0 lg:block">
          {/* Its own scroll when the list is taller than the window, so the tools under it stay reachable. */}
          <div className="sticky top-20 max-h-[calc(100vh-5rem)] space-y-6 overflow-y-auto overscroll-contain pb-6 pr-1 pt-6 [scrollbar-width:thin]">
            {checklist}
            {tools}
          </div>
        </aside>
      </div>

      {/* Phone: the same, in a sheet */}
      {sheet && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Your call prep">
          <button type="button" aria-label="Close" onClick={() => setSheet(false)} className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-white/10 bg-[#0b1220] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
            <button type="button" onClick={() => setSheet(false)} aria-label="Close" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-white/10">
              <X className="h-5 w-5 text-white/70" aria-hidden="true" />
            </button>
            {checklist}
            <div className="mt-6">{tools}</div>
          </div>
        </div>
      )}

      {viewer && <StoryViewer stories={viewer.stories} start={viewer.start} seen={seen} markSeen={markSeen} onClose={closeStory} />}

      {saveOpen && (
        <SaveSheet
          seen={store.seen}
          angle={angle}
          roas={showRoas}
          answered={`${progress.done} of ${progress.total}`}
          savedCount={saved.size}
          onSaved={() => choose('saved')}
          onSent={() => setStore((s) => (s.linkSent ? s : { ...s, linkSent: true }))}
          onClose={() => setSaveOpen(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] max-w-[90vw] -translate-x-1/2 truncate rounded-full bg-white px-4 py-2 text-[13px] font-bold text-[#0b1220] shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
