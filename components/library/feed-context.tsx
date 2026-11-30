'use client';

// ---------------------------------------------------------------------------
// What every post in the library shares:
//
//   sound   One switch for the whole feed, the way Instagram's works: turn
//           the sound on in one reel and the next one plays with it.
//   active  Which video is playing. Only one at a time; the last one to come
//           into view takes over, and leaving the screen gives it up.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

interface FeedContextValue {
  soundOn: boolean;
  setSoundOn: (on: boolean) => void;
  active: string | null;
  claim: (key: string) => void;
  release: (key: string) => void;
}

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: React.ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const claim = useCallback((key: string) => setActive(key), []);
  const release = useCallback((key: string) => setActive((cur) => (cur === key ? null : cur)), []);
  const value = useMemo(() => ({ soundOn, setSoundOn, active, claim, release }), [soundOn, active, claim, release]);
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed(): FeedContextValue {
  const v = useContext(FeedContext);
  if (!v) throw new Error('useFeed must be used inside FeedProvider');
  return v;
}
