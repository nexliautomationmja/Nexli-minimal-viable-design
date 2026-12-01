// Who a library post is from: the handle, the line under it and the
// picture. Shared by the feed's posts and the Stories player.
import type { LibraryPost } from '@/lib/education-library';
import { NexliMark } from './Cards';

export const AUTHORS = {
  nexli: { handle: 'NEXLI', sub: null as string | null, img: null as string | null, ai: false },
  daniela: { handle: 'DANIELA', sub: 'Nexli’s AI presenter', img: '/ai-avatars/daniela/portrait.webp', ai: true },
  marcel: { handle: 'MARCEL', sub: 'Founder, Nexli', img: '/library/marcel.webp', ai: false },
};

export function AuthorAvatar({ kind, size = 32, ring = false }: { kind: LibraryPost['author']['kind']; size?: number; ring?: boolean }) {
  const a = AUTHORS[kind];
  return (
    <span
      className="relative inline-flex shrink-0 rounded-full p-[2px]"
      style={{ background: ring ? 'linear-gradient(135deg, #2563eb, #06b6d4)' : 'transparent', width: size + 4, height: size + 4 }}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#050a18] bg-[#0b1220]">
        {a.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.img} alt="" className="h-full w-full object-cover" />
        ) : (
          <NexliMark className="h-[62%] w-[62%]" />
        )}
      </span>
    </span>
  );
}
