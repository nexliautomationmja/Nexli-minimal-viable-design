'use client';

// ---------------------------------------------------------------------------
// A compact day-and-time picker in front of Cal's form (Marcel, 2026-12-12:
// on a phone, Cal's month view filled the screen with the times below it,
// and the page jumped down to them and back up to the form; "Is there way we
// can do a wrapper of the embed or something and it still work?").
//
// Days with open times as a row of chips, that day's times under them, both
// on one phone screen. A time hands its instant to VslBooking, which opens
// Cal's own form straight on it (Cal's `slot`), so the booking, its webhook
// and everything after it are Cal's as before. Times come from
// /api/cal/slots in the visitor's own time zone.
//
// Only the days Marcel has open (Marcel, 2026-12-12: "Only show the days I
// have available on the wrapper"): every one in the next 60 days is a chip,
// so there is no "more dates" link to Cal's month grid, where the closed
// days show too. Only if the times can't be had at all (Cal down, nothing
// open) does onFallback put Cal's full calendar back.
// ---------------------------------------------------------------------------
import { useEffect, useId, useState } from 'react';

interface Day {
  /** YYYY-MM-DD in the visitor's zone. */
  date: string;
  /** UTC ISO instants. */
  slots: string[];
}

export interface PickedSlot {
  /** The UTC ISO instant, as Cal's `slot`. */
  iso: string;
  /** YYYY-MM-DD in the visitor's zone, as Cal's `date`. */
  date: string;
  /** "Mon, Dec 14 at 10:00 AM", for the line over the form. */
  label: string;
}

const BRAND = '#2563eb';

function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
  } catch {
    return 'America/New_York';
  }
}

function fmt(iso: string, tz: string, o: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat('en-US', { ...o, timeZone: tz }).format(new Date(iso));
  } catch {
    return new Intl.DateTimeFormat('en-US', o).format(new Date(iso));
  }
}

export default function QuickSlotPicker({
  onPick,
  onFallback,
}: {
  onPick: (slot: PickedSlot) => void;
  onFallback: () => void;
}) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [tz, setTz] = useState('America/New_York');
  const [selected, setSelected] = useState(0);
  const timesId = useId();

  useEffect(() => {
    const zone = browserTimeZone();
    setTz(zone);
    let cancelled = false;
    fetch(`/api/cal/slots?tz=${encodeURIComponent(zone)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { ok?: boolean; days?: Day[] } | null) => {
        if (cancelled) return;
        const list = j?.ok && Array.isArray(j.days) ? j.days.filter((d) => d.slots?.length) : [];
        if (!list.length) return onFallback();
        setDays(list);
      })
      .catch(() => {
        if (!cancelled) onFallback();
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!days) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-6 lg:max-w-none lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading open times</span>
        <div className="h-3 w-28 rounded bg-white/10" />
        <div className="mt-3 flex gap-2 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-[76px] w-[4.5rem] shrink-0 animate-pulse rounded-xl bg-white/[0.06]" />
          ))}
        </div>
        <div className="mt-6 h-3 w-40 rounded bg-white/10" />
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
          ))}
        </div>
      </div>
    );
  }

  const day = days[Math.min(selected, days.length - 1)];
  const dayLong = fmt(day.slots[0], tz, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left sm:p-6 lg:max-w-none lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
      <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">Choose a day</span>
      {/* One row; on a phone it scrolls sideways, edge to edge. */}
      <div
        role="group"
        aria-label="Days with open times"
        className="-mx-4 mt-2.5 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {days.map((d, i) => {
          const on = i === selected;
          const first = d.slots[0];
          return (
            <button
              key={d.date}
              type="button"
              aria-pressed={on}
              aria-controls={timesId}
              aria-label={fmt(first, tz, { weekday: 'long', month: 'long', day: 'numeric' })}
              onClick={() => setSelected(i)}
              className={`flex h-[76px] w-[4.5rem] shrink-0 cursor-pointer snap-start flex-col items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                on ? 'border-transparent text-white' : 'border-white/12 bg-white/[0.04] text-white/85 hover:border-white/30'
              }`}
              style={on ? { backgroundColor: BRAND } : undefined}
            >
              <span className={`text-[11px] font-bold uppercase tracking-wider ${on ? 'text-white/85' : 'text-white/55'}`}>
                {fmt(first, tz, { weekday: 'short' })}
              </span>
              <span className="text-xl font-black leading-tight tabular-nums">{fmt(first, tz, { day: 'numeric' })}</span>
              <span className={`text-[11px] font-semibold ${on ? 'text-white/85' : 'text-white/55'}`}>
                {fmt(first, tz, { month: 'short' })}
              </span>
            </button>
          );
        })}
      </div>

      <span className="mt-5 block text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
        Pick a time <span className="normal-case tracking-normal text-white/50">· {dayLong}</span>
      </span>
      <div id={timesId} role="group" aria-label={`Times on ${dayLong}`} className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {day.slots.map((iso) => {
          const time = fmt(iso, tz, { hour: 'numeric', minute: '2-digit' });
          return (
            <button
              key={iso}
              type="button"
              aria-label={`${dayLong} at ${time}`}
              onClick={() =>
                onPick({ iso, date: day.date, label: `${fmt(iso, tz, { weekday: 'short', month: 'short', day: 'numeric' })} at ${time}` })
              }
              className="min-h-[48px] cursor-pointer rounded-xl border border-white/15 bg-white/[0.05] px-2 text-[15px] font-semibold tabular-nums text-white transition-colors hover:border-blue-400/70 hover:bg-blue-500/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {time}
            </button>
          );
        })}
      </div>

    </div>
  );
}
