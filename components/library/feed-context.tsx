'use client';

// ---------------------------------------------------------------------------
// What every post in the library shares:
//
//   sound    One switch for the whole feed, the way Instagram's works: turn
//            the sound on in one reel and the next one plays with it. The
//            Stories player shares it too.
//   active   Which video is playing. Only one at a time; the last one to come
//            into view takes over, and leaving the screen gives it up.
//   overlay  The Stories player is open. Feed videos hold still under it and
//            keep their claim, so the one on screen carries on when it closes.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

interface FeedContextValue {
  soundOn: boolean;
  setSoundOn: (on: boolean) => void;
  active: string | null;
  claim: (key: string) => void;
  release: (key: string) => void;
  overlay: boolean;
  setOverlay: (open: boolean) => void;
}

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: React.ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [overlay, setOverlay] = useState(false);
  const claim = useCallback((key: string) => setActive(key), []);
  const release = useCallback((key: string) => setActive((cur) => (cur === key ? null : cur)), []);
  const value = useMemo(
    () => ({ soundOn, setSoundOn, active, claim, release, overlay, setOverlay }),
    [soundOn, active, claim, release, overlay],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed(): FeedContextValue {
  const v = useContext(FeedContext);
  if (!v) throw new Error('useFeed must be used inside FeedProvider');
  return v;
}
