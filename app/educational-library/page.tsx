// ---------------------------------------------------------------------------
// /educational-library — the Instagram-style feed a booked firm owner binges
// between booking and the call (Marcel, 2026-11-30). The posts and the
// rules their copy follows are in lib/education-library; the feed is
// components/library/LibraryFeed.
//
// Server component on purpose: it reads the data module here and hands the
// finished posts to the client as props, so the offer, the FAQ and Candor's
// matchers never ship to the browser.
//
// noindex, like /booking-confirmed-b: it is for people who have booked, it
// shows the price and the performance pay, and it links to the demo firm.
// Ungated for the same reason that page is: the link has to open from an
// email on a phone that has never visited the site.
//
// Suspense because the feed reads ?name= and ?topic= with useSearchParams.
// ---------------------------------------------------------------------------
import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import LibraryFeed from '@/components/library/LibraryFeed';
import { POSTS, TOPICS } from '@/lib/education-library';

export const metadata: Metadata = {
  title: 'The Nexli Library: Everything Before Your Call | Nexli',
  description: 'The ads, the AI avatars, the website and portal, the math and the price, in a feed you can get through before the call.',
  robots: 'noindex, nofollow',
  alternates: { canonical: '/educational-library' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#020617',
};

export default function EducationalLibraryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
      <LibraryFeed topics={TOPICS} posts={POSTS} />
    </Suspense>
  );
}
