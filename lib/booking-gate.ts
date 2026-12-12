// ---------------------------------------------------------------------------
// Who can't book the VSL call (Marcel, 2026-12-12: "people under 750k ...
// can't book and those who aren't decision makers can't book the call").
// One rule for the step questions in the browser (components/funnel/
// BookingSteps) and for the server that makes the booking (app/api/cal/
// book), so the page can't be talked past.
// ---------------------------------------------------------------------------
import { revenueBelowFloor } from '@/lib/revenue-floor';

/** "I'm not involved in decisions like this", whatever Cal words it as. */
export function notADecisionMaker(role: string): boolean {
  return /not involved|no say|not a decision/i.test(role);
}

export type BookingStop = 'revenue' | 'role';

/** Why this firm can't book, or null if it can. */
export function bookingStop(role: string, revenue: string): BookingStop | null {
  if (notADecisionMaker(role)) return 'role';
  if (revenueBelowFloor(revenue)) return 'revenue';
  return null;
}
