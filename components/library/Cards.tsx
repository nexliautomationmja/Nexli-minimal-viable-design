// ---------------------------------------------------------------------------
// The designed slides: what a Nexli carousel post looks like. Every size is
// in container units (cqw) so a card scales like an image: the same card on
// a 390px phone and in the 470px desktop column has the same proportions.
//
// No <p> or <h*> tags: globals.css colours both over any text-* class, and
// this page is dark whatever the site theme is.
// ---------------------------------------------------------------------------
import { useId } from 'react';
import type { ImageMedia, ShowcaseCard, TextCard } from '@/lib/education-library';
import { GRADIENT_TEXT, splitStars } from './util';

const GLOWS: Record<NonNullable<TextCard['tone']>, string> = {
  blue: 'radial-gradient(120% 75% at 0% 0%, rgba(37,99,235,0.42), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(6,182,212,0.28), transparent 60%)',
  green:
    'radial-gradient(120% 75% at 0% 0%, rgba(16,185,129,0.34), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(34,211,238,0.24), transparent 60%)',
  warm: 'radial-gradient(120% 75% at 0% 0%, rgba(249,115,22,0.30), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(225,29,72,0.20), transparent 60%)',
};

const KICKER: Record<NonNullable<TextCard['tone']>, string> = { blue: '#22d3ee', green: '#34d399', warm: '#fb923c' };

export function NexliMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`nx-${id}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <path d="M4 36L20 24L4 12L4 20L12 24L4 28L4 36Z" fill="#2563EB" />
      <path d="M12 36L28 24L12 12L12 18L18 24L12 30L12 36Z" fill={`url(#nx-${id})`} />
      <path d="M20 36L44 24L20 12L20 18L32 24L20 30L20 36Z" fill="#06B6D4" />
    </svg>
  );
}

export function Stars({ text }: { text: string }) {
  return (
    <>
      {splitStars(text).map((part, i) =>
        i % 2 ? (
          <span key={i} className={GRADIENT_TEXT}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function Frame({ tone = 'blue', children }: { tone?: TextCard['tone']; children: React.ReactNode }) {
  return (
    <div className="@container absolute inset-0 overflow-hidden" style={{ background: `${GLOWS[tone]}, #050a18` }}>
      {/* A faint grid, the texture the rest of the site's dark sections use. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '8cqw 8cqw',
          maskImage: 'radial-gradient(ellipse at 50% 40%, black 30%, transparent 75%)',
        }}
      />
      {children}
    </div>
  );
}

export function Brand() {
  return (
    <div className="flex items-center gap-[1.6cqw]">
      <NexliMark className="h-[5cqw] w-[5cqw]" />
      <span className="font-black tracking-tight text-white/85" style={{ fontSize: '3.4cqw' }}>
        NEXLI
      </span>
    </div>
  );
}

export function TextCardView({ card }: { card: TextCard }) {
  const tone = card.tone ?? 'blue';
  const dense = (card.list?.length ?? 0) > 4 || (card.sum?.length ?? 0) > 0;
  return (
    <Frame tone={tone}>
      <div className="absolute inset-0 flex flex-col p-[7.5cqw]">
        <Brand />
        <div className="flex flex-1 flex-col justify-center">
          {card.kicker && (
            <span className="block font-black uppercase" style={{ fontSize: '3.3cqw', letterSpacing: '0.16em', color: KICKER[tone] }}>
              {card.kicker}
            </span>
          )}
          <span
            className="mt-[2.6cqw] block font-black text-white"
            style={{ fontSize: dense ? '6.6cqw' : card.title.length > 60 ? '7.4cqw' : '8.6cqw', lineHeight: 1.06, letterSpacing: '-0.025em' }}
          >
            <Stars text={card.title} />
          </span>
          {card.body && (
            <span className="mt-[4cqw] block text-white/70" style={{ fontSize: '4.1cqw', lineHeight: 1.45 }}>
              {card.body}
            </span>
          )}
          {card.list && (
            <span className="mt-[4.5cqw] flex flex-col" style={{ gap: dense ? '2.2cqw' : '3cqw' }}>
              {card.list.map((item, i) => (
                <span key={item} className="flex items-start gap-[2.6cqw]">
                  <span
                    className="flex shrink-0 items-center justify-center rounded-full font-black text-[#050a18]"
                    style={{ width: '5.4cqw', height: '5.4cqw', fontSize: '2.9cqw', marginTop: '0.3cqw', background: KICKER[tone] }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-white/85" style={{ fontSize: dense ? '3.7cqw' : '4.1cqw', lineHeight: 1.38 }}>
                    {item}
                  </span>
                </span>
              ))}
            </span>
          )}
          {card.sum && (
            <span className="mt-[4.5cqw] flex flex-col rounded-[3cqw] border border-white/10 bg-white/[0.04] p-[4cqw]" style={{ gap: '2.2cqw' }}>
              {card.sum.map((row, i) => {
                const last = i === card.sum!.length - 1;
                const net = i === card.sum!.length - 2;
                return (
                  <span
                    key={row.label}
                    className={`flex items-baseline justify-between gap-[3cqw] ${net ? 'border-t border-white/15 pt-[2.2cqw]' : ''}`}
                  >
                    <span className={last ? 'font-bold text-white' : 'text-white/65'} style={{ fontSize: '3.5cqw', lineHeight: 1.3 }}>
                      {row.label}
                    </span>
                    <span
                      className="shrink-0 font-black tabular-nums"
                      style={{ fontSize: last ? '5.4cqw' : '3.9cqw', color: last ? KICKER[tone] : net ? '#fff' : 'rgba(255,255,255,0.85)' }}
                    >
                      {row.value}
                    </span>
                  </span>
                );
              })}
            </span>
          )}
        </div>
        <span className="block text-white/55" style={{ fontSize: '2.8cqw' }}>
          nexli.net
        </span>
      </div>
    </Frame>
  );
}

export function ShowcaseView({ card }: { card: ShowcaseCard }) {
  const phone = card.device === 'phone';
  return (
    <Frame>
      <div className="absolute inset-x-0 top-0 p-[7.5cqw] pb-0">
        {/* The brand alone on its row and the kicker under it, like a text
            card: a carousel's slide counter sits in the top-right corner. */}
        <Brand />
        <span className="mt-[4cqw] block font-black uppercase" style={{ fontSize: '3.1cqw', letterSpacing: '0.16em', color: '#22d3ee' }}>
          {card.kicker}
        </span>
        <span className="mt-[1.8cqw] block font-black text-white" style={{ fontSize: '7.6cqw', lineHeight: 1.06, letterSpacing: '-0.025em' }}>
          <Stars text={card.title} />
        </span>
      </div>
      {phone ? (
        <div
          className="absolute left-1/2 -translate-x-1/2 overflow-hidden border-white/15 bg-black shadow-[0_30px_80px_-20px_rgba(34,211,238,0.35)]"
          style={{ top: '40%', width: '50cqw', height: '108cqw', borderRadius: '6.5cqw', borderWidth: '1.4cqw', borderColor: '#1e293b' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {/* A phone screenshot (about 0.46 wide) fills the frame. Anything
              wider, like a 9:16 ad or a portrait, fits the frame's width
              instead, so its sides aren't cut off. */}
          <img
            src={card.image.src}
            alt={card.image.alt}
            className={`h-full w-full object-top ${card.image.ratio > 0.5 ? 'object-contain' : 'object-cover'}`}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : (
        <div
          className="absolute left-1/2 -translate-x-1/2 overflow-hidden border border-white/15 bg-[#0b1220] shadow-[0_30px_80px_-20px_rgba(34,211,238,0.35)]"
          style={{ top: '42%', width: '88cqw', borderRadius: '2.4cqw' }}
        >
          <div className="flex items-center gap-[1.4cqw] border-b border-white/10 px-[3cqw]" style={{ height: '5.4cqw' }}>
            {['#f87171', '#fbbf24', '#34d399'].map((c) => (
              <span key={c} className="rounded-full" style={{ width: '1.6cqw', height: '1.6cqw', background: c }} />
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={card.image.src}
            alt={card.image.alt}
            className="block w-full"
            style={{ aspectRatio: String(card.image.ratio) }}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
    </Frame>
  );
}

/**
 * A picture, shown whole over a blurred copy of itself, the way the ad lab
 * on the booking page shows creatives: if it isn't quite the frame's shape,
 * nothing on the creative gets cropped.
 */
export function ImageView({ image }: { image: ImageMedia }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" loading="lazy" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} className="relative h-full w-full object-contain" loading="lazy" decoding="async" />
    </div>
  );
}
