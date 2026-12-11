'use client';

// ---------------------------------------------------------------------------
// "Save" at the top of the library (Marcel, 2026-12-01): "Save it here.
// We'll send a text message of your link so you can continue with your
// videos up until your meeting."
//
// WHAT HAPPENS. The sheet sends the posts they've seen (as ?s=, util
// seenToParam), their VSL and the ROAS flag to /api/library/save-link. The
// route finds their booking, writes a signed link to the library with their
// progress in it to the GHL contact's resume_url, and re-adds the tag
// 'library link requested'. A GHL workflow on that tag sends the text, so
// Marcel picks the number it comes from and the wording there.
//
// WHO IT TEXTS. Only someone who has booked a call: by the signed lead
// cookie when they came in from one of our links, otherwise by the number
// they type, matched against the bookings. Never an arbitrary number.
//
// Also the way back to the posts they bookmarked, which the header's
// bookmark used to open on its own.
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, ChevronRight, Loader2, MessageSquareText, X } from 'lucide-react';
import { seenToParam } from './util';

type Phase = 'checking' | 'form' | 'sending' | 'sent';

const ERRORS: Record<string, string> = {
  not_found: 'We couldn’t find a call booked with that number. Use the number you booked with.',
  invalid: 'That doesn’t look like a mobile number. Check it and try again.',
  limited: 'That’s a few texts already. Try again in a little while.',
};

export default function SaveSheet({
  seen,
  angle,
  roas,
  answered,
  savedCount,
  onSaved,
  onSent,
  onClose,
}: {
  seen: string[];
  angle: string | null;
  roas: boolean;
  /** "3 of 15", for the line about their progress. */
  answered: string;
  savedCount: number;
  /** Show the posts they bookmarked. */
  onSaved: () => void;
  /** Their link is on its way: the page stops pointing at Save. */
  onSent: () => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('checking');
  // The number we already know, masked ("•••-1234"), when they came in from one of our links.
  const [known, setKnown] = useState<string | null>(null);
  const [useOther, setUseOther] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    fetch('/api/library/save-link', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { known?: boolean; phone?: string } | null) => {
        if (!live) return;
        if (d?.known && d.phone) setKnown(d.phone);
        setPhase('form');
      })
      .catch(() => live && setPhase('form'));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = before;
    };
  }, [onClose]);

  const typing = !known || useOther;
  useEffect(() => {
    if (phase === 'form' && typing) input.current?.focus();
  }, [phase, typing]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (phase === 'sending') return;
    if (typing && phone.replace(/\D/g, '').length < 10) {
      setError(ERRORS.invalid);
      return;
    }
    setError(null);
    setPhase('sending');
    try {
      const r = await fetch('/api/library/save-link', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: typing ? phone : undefined, seen: seenToParam(seen), angle, roas, answered }),
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; phone?: string; reason?: string };
      if (r.ok && d.ok) {
        setSentTo(d.phone ?? null);
        setPhase('sent');
        onSent();
        return;
      }
      setError(ERRORS[d.reason ?? ''] ?? 'Something went wrong on our side. Try again in a moment.');
    } catch {
      setError('Couldn’t reach us. Check your connection and try again.');
    }
    setPhase('form');
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="lib-save-title">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div className="relative w-full max-w-md rounded-t-2xl border-t border-white/10 bg-[#0b1220] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:rounded-2xl sm:border sm:pb-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-white/10">
          <X className="h-5 w-5 text-white/70" aria-hidden="true" />
        </button>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb]/35 to-[#06b6d4]/25">
          <MessageSquareText className="h-5 w-5 text-cyan-300" aria-hidden="true" />
        </span>
        <span id="lib-save-title" className="mt-3 block text-[20px] font-black leading-tight text-white">
          Save your progress
        </span>
        <span className="mt-1.5 block text-[14px] leading-relaxed text-white/65">
          We’ll text you your link, so everything you need to know about us is one tap away, right up to your call. You pick up right where you left off: {answered} questions answered so far.
        </span>

        {phase === 'sent' ? (
          <div className="mt-5 flex gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] p-3.5" role="status">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-[#04130d]">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className="text-[14px] leading-snug text-white/80">
              <span className="block font-bold text-emerald-300">On its way{sentTo ? ` to ${sentTo}` : ''}.</span>
              Tap the link in the text to pick up where you left off, on any device.
            </span>
          </div>
        ) : phase === 'checking' ? (
          <div className="mt-5 flex h-[52px] items-center justify-center text-white/50">
            <Loader2 className="h-5 w-5 animate-spin" aria-label="Loading" />
          </div>
        ) : (
          <form onSubmit={send} className="mt-5" noValidate>
            {typing && (
              <label className="block">
                <span className="block text-[13px] font-bold text-white/80">Your mobile number</span>
                <input
                  ref={input}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                  aria-invalid={!!error}
                  aria-describedby="lib-save-help"
                  className="mt-1.5 block h-12 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[16px] text-white placeholder:text-white/55 focus:border-cyan-300/60 focus:outline-none"
                />
                <span id="lib-save-help" className="mt-1.5 block text-[12.5px] text-white/55">
                  The number you booked your call with.
                </span>
              </label>
            )}
            {error && (
              <span className="mt-2.5 block text-[13px] font-semibold leading-snug text-rose-300" role="alert">
                {error}
              </span>
            )}
            <button
              type="submit"
              disabled={phase === 'sending'}
              className={`flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#0891b2] text-[15px] font-bold text-white shadow-lg shadow-cyan-500/20 transition-opacity disabled:opacity-70 ${typing ? 'mt-4' : ''}`}
            >
              {phase === 'sending' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {typing ? 'Text me my link' : `Text it to ${known}`}
            </button>
            {known && !useOther && (
              <button type="button" onClick={() => setUseOther(true)} className="mt-2.5 block w-full text-center text-[13px] font-semibold text-white/55 hover:text-white/80">
                Use a different number
              </button>
            )}
          </form>
        )}

        {/* The posts they bookmarked, which the header's bookmark used to open. */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onSaved();
          }}
          disabled={!savedCount}
          className="mt-5 flex w-full items-center gap-3 border-t border-white/10 pt-4 text-left disabled:cursor-default"
        >
          <Bookmark className={`h-5 w-5 shrink-0 ${savedCount ? 'fill-white text-white' : 'text-white/40'}`} aria-hidden="true" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className={`block text-[14px] font-bold ${savedCount ? 'text-white' : 'text-white/55'}`}>
              {savedCount ? `Your saved posts (${savedCount})` : 'No saved posts yet'}
            </span>
            <span className="block text-[12.5px] text-white/55">
              {savedCount ? 'In this browser' : 'Tap the bookmark on any post to keep it for the call.'}
            </span>
          </span>
          {!!savedCount && <ChevronRight className="h-4 w-4 shrink-0 text-white/35" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
