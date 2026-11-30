'use client';

// ---------------------------------------------------------------------------
// /educational-library: the feed, its story circles and the call-prep
// checklist. The posts and topics arrive as props from the page (a server
// component), so none of lib/education-library's sources ship to the client.
//
// THE CHECKLIST is the point of the page. Each topic is ticked once its
// essentials (the posts marked `core`) have been seen, and "call-ready" is
// the share of essentials seen. A prospect who reaches 100% has seen the
// system, the math, the price and the answers to the objections, which is
// what turns the call into "when do we start".
//
// WHAT IS REMEMBERED, AND WHERE: seen, liked and saved posts, in this
// browser only (localStorage, wrapped so a private window still works).
// Nothing is sent anywhere; the page fires one ViewContent like the
// booking page does.
//
// LINKS INTO IT: ?name=Dana greets them; ?topic=price opens on one topic;
// #p-<post id> scrolls to one post (the share button copies that link).
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, BarChart3, Bookmark, Calculator, Check, ChevronRight, MessageCircle, Sparkles, UserRound, X } from 'lucide-react';
import type { LibraryPost, LibraryTopic, TopicId } from '@/lib/education-library';
import { trackMetaEvent } from '@/lib/meta-events';
import { FeedProvider } from './feed-context';
import PostCard from './PostCard';
import { NexliMark } from './Cards';
import { GRADIENT_TEXT } from './util';

const STORE_KEY = 'nexli-library:v1';
type Filter = 'all' | 'saved' | TopicId;
interface Store {
  seen: string[];
  liked: string[];
  saved: string[];
}

function load(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    const arr = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);
    return { seen: arr(raw.seen), liked: arr(raw.liked), saved: arr(raw.saved) };
  } catch {
    return { seen: [], liked: [], saved: [] };
  }
}

const TOOLS = [
  { href: '/roas-calculator', label: 'ROAS calculator', sub: 'Your cost per call, clients and ROAS', Icon: Calculator },
  { href: '/math', label: 'See the Math', sub: 'Three scenarios, worked out', Icon: BarChart3 },
  { href: '/candor', label: 'Ask Daniela', sub: 'Our AI assistant, for anything else', Icon: MessageCircle },
  { href: '/ai-avatars', label: 'AI avatar library', sub: 'The faces we cast your ads from', Icon: UserRound },
];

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

export default function LibraryFeed({ topics, posts }: { topics: LibraryTopic[]; posts: LibraryPost[] }) {
  return (
    <FeedProvider>
      <Feed topics={topics} posts={posts} />
    </FeedProvider>
  );
}

function Feed({ topics, posts }: { topics: LibraryTopic[]; posts: LibraryPost[] }) {
  const params = useSearchParams();
  const firstName = (params.get('name') || '').trim().split(/\s+/)[0].slice(0, 40);
  const [store, setStore] = useState<Store>({ seen: [], liked: [], saved: [] });
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const feedTop = useRef<HTMLDivElement>(null);

  const topicById = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);
  const seen = useMemo(() => new Set(store.seen), [store.seen]);
  const liked = useMemo(() => new Set(store.liked), [store.liked]);
  const saved = useMemo(() => new Set(store.saved), [store.saved]);

  // Load what this browser remembers, then honour ?topic= and #p-<id>.
  useEffect(() => {
    setStore(load());
    setLoaded(true);
    const t = params.get('topic');
    if (t && topics.some((x) => x.id === t)) setFilter(t as TopicId);
    const hash = window.location.hash;
    if (hash.startsWith('#p-')) {
      setFilter('all');
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 250);
    }
    trackMetaEvent('ViewContent', { content_name: 'Educational Library', content_category: 'Library' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      /* private window: the ticks just won't outlast the visit */
    }
  }, [store, loaded]);

  const markSeen = useCallback((id: string) => setStore((s) => (s.seen.includes(id) ? s : { ...s, seen: [...s.seen, id] })), []);
  const toggle = (key: 'liked' | 'saved', id: string) =>
    setStore((s) => ({ ...s, [key]: s[key].includes(id) ? s[key].filter((x) => x !== id) : [...s[key], id] }));

  // Per topic: its essentials, and whether they've all been seen.
  const progress = useMemo(() => {
    const byTopic = new Map<TopicId, { core: number; coreSeen: number; total: number; seen: number }>();
    for (const t of topics) byTopic.set(t.id, { core: 0, coreSeen: 0, total: 0, seen: 0 });
    for (const p of posts) {
      const b = byTopic.get(p.topic)!;
      b.total++;
      if (seen.has(p.id)) b.seen++;
      if (p.core) {
        b.core++;
        if (seen.has(p.id)) b.coreSeen++;
      }
    }
    const core = posts.filter((p) => p.core).length;
    const coreSeen = posts.filter((p) => p.core && seen.has(p.id)).length;
    return { byTopic, core, coreSeen, pct: core ? coreSeen / core : 0 };
  }, [topics, posts, seen]);
  const topicDone = (id: TopicId) => {
    const b = progress.byTopic.get(id)!;
    return b.core > 0 && b.coreSeen >= b.core;
  };

  const visible = useMemo(() => {
    if (filter === 'all') return posts;
    if (filter === 'saved') return posts.filter((p) => saved.has(p.id));
    return posts.filter((p) => p.topic === filter);
  }, [filter, posts, saved]);

  const choose = (f: Filter) => {
    setFilter((cur) => (cur === f && f !== 'all' ? 'all' : f));
    setSheet(false);
    requestAnimationFrame(() => {
      const el = feedTop.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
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

  const topicIndex = filter !== 'all' && filter !== 'saved' ? topics.findIndex((t) => t.id === filter) : -1;
  const current = topicIndex >= 0 ? topics[topicIndex] : null;
  const next = topicIndex >= 0 ? topics[topicIndex + 1] : null;
  const remaining = topics.filter((t) => !topicDone(t.id));
  const pctLabel = `${Math.round(progress.pct * 100)}%`;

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
            {progress.coreSeen} of {progress.core} essentials seen
          </span>
        </div>
      </div>
      {progress.pct >= 1 && (
        <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] p-3.5">
          <span className="block text-[14px] font-black text-emerald-300">You’re ready for your call.</span>
          <span className="mt-1 block text-[13px] leading-relaxed text-white/70">
            You’ve seen the system, the math and the price. On the call, the only question left is when you’d like to start.
          </span>
        </div>
      )}
      <ul className="mt-4 space-y-1">
        {topics.map((t) => {
          const done = topicDone(t.id);
          const b = progress.byTopic.get(t.id)!;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => choose(t.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.05] ${filter === t.id ? 'bg-white/[0.06]' : ''}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    done ? 'border-emerald-400 bg-emerald-400 text-[#04130d]' : 'border-white/25 text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className={`block text-[13.5px] font-bold ${done ? 'text-white/60' : 'text-white'}`}>{t.question}</span>
                  <span className="block text-[12px] text-white/40">
                    {t.label} · {b.seen}/{b.total} seen
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-white/30" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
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
            <button
              type="button"
              onClick={() => choose('saved')}
              aria-label="Saved posts"
              aria-pressed={filter === 'saved'}
              className="rounded-full p-2 hover:bg-white/[0.06]"
            >
              <Bookmark className={`h-[22px] w-[22px] ${filter === 'saved' ? 'fill-white' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1000px] justify-center gap-10 lg:px-4">
        <main className="w-full max-w-[470px] pb-24">
          {/* Greeting */}
          <section className="px-4 pb-2 pt-6">
            <span className="block text-[12px] font-black uppercase tracking-[0.18em] text-cyan-300">The Nexli library</span>
            <h1 className="mt-2 text-[26px] font-black leading-[1.08] tracking-tight sm:text-[30px]" style={{ color: '#fff' }}>
              {firstName ? `${firstName}, everything ` : 'Everything '}
              <span className={GRADIENT_TEXT}>before your call.</span>
            </h1>
            <span className="mt-2.5 block text-[14.5px] leading-relaxed text-white/65">
              Scroll it like your feed. Each post answers one question firm owners ask before they buy, so by the time we speak the only
              question left is when you’d like to start.
            </span>
            <button
              type="button"
              onClick={() => setSheet(true)}
              className="mt-4 flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left lg:hidden"
            >
              <span className="relative inline-flex">
                <Ring pct={progress.pct} size={40} />
                <span className="absolute inset-0 flex items-center justify-center text-[10.5px] font-black tabular-nums">{pctLabel}</span>
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[14px] font-bold">
                  {progress.pct >= 1 ? 'You’re ready for your call' : `${progress.coreSeen} of ${progress.core} essentials seen`}
                </span>
                <span className="block text-[12.5px] text-white/50">
                  {progress.pct >= 1 ? 'Everything else here is bonus' : 'Tap to see what’s left before the call'}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 text-white/35" aria-hidden="true" />
            </button>
          </section>

          {/* Story circles: one per topic */}
          <nav aria-label="Topics" className="border-b border-white/10 sm:border-0">
            <ul
              className="flex gap-3.5 overflow-x-auto px-4 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              // Fades the last circle, so a row that runs off the edge reads as "scroll for more".
              style={{ maskImage: 'linear-gradient(90deg, #000 86%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, #000 86%, transparent)' }}
            >
              {topics.map((t) => {
                const b = progress.byTopic.get(t.id)!;
                const done = topicDone(t.id);
                const fresh = b.seen < b.total;
                const on = filter === t.id;
                return (
                  <li key={t.id} className="shrink-0">
                    <button type="button" onClick={() => choose(t.id)} className="flex w-[72px] flex-col items-center gap-1.5" aria-pressed={on}>
                      <span
                        className="relative rounded-full p-[2.5px]"
                        style={{ background: fresh ? 'conic-gradient(from 210deg, #2563eb, #22d3ee, #60a5fa, #2563eb)' : 'rgba(255,255,255,0.2)' }}
                      >
                        <span className={`block h-[62px] w-[62px] overflow-hidden rounded-full border-[3px] ${on ? 'border-white' : 'border-[#020617]'} bg-[#0b1220]`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={t.cover} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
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
          </nav>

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
                  {current ? `“${current.question}” · ${visible.length} posts` : `${visible.length} saved post${visible.length === 1 ? '' : 's'}, in this browser`}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-0 sm:space-y-5 sm:pt-2">
            {visible.map((p) => (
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
              />
            ))}
          </div>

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
                  onClick={() => choose(next.id)}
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
                    {remaining.map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => choose(t.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left text-[13.5px] font-bold hover:bg-white/[0.06]"
                        >
                          {t.question}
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
          <div className="sticky top-20 space-y-6 pt-6">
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

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] max-w-[90vw] -translate-x-1/2 truncate rounded-full bg-white px-4 py-2 text-[13px] font-bold text-[#0b1220] shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
