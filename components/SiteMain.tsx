'use client';

// ---------------------------------------------------------------------------
// The page's one <main> landmark, and the target of the skip link in
// app/layout.tsx. Screen-reader users jump to it with one key; keyboard
// users reach it past the navbar with "Skip to main content".
//
// Pages render inside it, so a page must NOT add its own <main> (two main
// landmarks, one nested in the other, is an accessibility error): use a
// <div> for the page's outer wrapper instead.
//
// The exception is a client firm's website (lib/use-is-firm-site): it has
// its own header, <main id="main-content"> and footer (components/firm-site/
// FirmSitePage.tsx), so here it gets no wrapper at all.
// ---------------------------------------------------------------------------

import { useIsFirmSite } from '../lib/use-is-firm-site';

export const MAIN_CONTENT_ID = 'main-content';

export default function SiteMain({ children }: { children: React.ReactNode }) {
  const isFirmSite = useIsFirmSite();
  if (isFirmSite) return <>{children}</>;
  return (
    // tabIndex -1: the skip link moves focus here, so the next Tab goes to
    // the first control in the page rather than back to the top.
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="outline-none">
      {children}
    </main>
  );
}
