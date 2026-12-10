// ---------------------------------------------------------------------------
// Is a firm under the $750K revenue floor? Read from whatever its revenue
// answer says: the old qualifier's band values ('under-750k', '400k-500k',
// lib/qualification-steps) or the Cal booking form's revenue question,
// worded however it is set up ("Under $750K", "$500K – $750K", "$1M–$5M",
// "$5M+", "$600,000").
//
// Marcel, 2026-12-08: a firm that says it is under $750K is never a
// HighIntentLead (lib/meta-high-intent). "They don't fit the revenue
// qualifications."
//
// Only a clear "under" counts. A band that straddles the line ('500k-1m',
// "Under $1M") can't say which side the firm is on, so it doesn't count
// against them, the same call lib/lead-scoring makes. Nothing readable:
// false. The floor is never advertised (AUDIENCE_REVENUE in lib/site).
// ---------------------------------------------------------------------------

export const REVENUE_FLOOR = 750_000;

const UNIT: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, mm: 1e6, million: 1e6 };

/** Every dollar amount in an answer: "$1-5M" is [1M, 5M], "under-750k" is [750K]. */
function amounts(text: string): number[] {
  const found = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(thousand|million|mm|k|m)?(?![a-z])/g)].map((m) => ({
    n: Number(m[1]),
    unit: m[2] ? UNIT[m[2]] : null,
  }));
  const out: number[] = [];
  found.forEach((f, i) => {
    // A bare small number takes the next one's unit ("$1-5M"); a bare big
    // one is already dollars ("$600000"); anything else isn't an amount.
    const unit = f.unit ?? (f.n >= 1000 ? 1 : found[i + 1]?.unit ?? null);
    if (unit) out.push(f.n * unit);
  });
  return out;
}

export function revenueBelowFloor(answer: string | null | undefined): boolean {
  if (!answer) return false;
  const text = answer.toLowerCase().replace(/,/g, '');
  const dollars = amounts(text);
  if (!dollars.length) return false;
  // Open-ended upward ("$5M+", "over $1M"): not under.
  if (/\+|plus|over|more than|above|or more/.test(text)) return false;
  const top = Math.max(...dollars);
  // "Under $750K", "$500K–$750K": the whole band is under the floor.
  if (/under|less than|below|<|up to/.test(text) || dollars.length > 1) return top <= REVENUE_FLOOR;
  // One figure ("$600,000"): $750K itself is at the floor, not under it.
  return top < REVENUE_FLOOR;
}
