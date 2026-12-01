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
import { FEED_LEAD, POSTS, QUESTIONS, QUESTION_GROUPS, STORIES, TOPICS } from '@/lib/education-library';

// THE LINK PREVIEW matters here: this page is texted and emailed after
// booking. Without its own openGraph it showed the site's default card.
// The picture is opengraph-image.jpg beside this file (Next adds it as
// og:image); it was rendered once from HTML with the site's fonts. twitter
// sets no image on purpose, so X falls back to the same og:image rather
// than the layout's default.
const TITLE = 'Everything before your call | The Nexli Library';
const DESCRIPTION = 'Short videos on the ads, the math and the price, answering the questions firm owners ask before they buy. Watch them before we speak.';

export const metadata: Metadata = {
  title: 'The Nexli Library: Everything Before Your Call | Nexli',
  description: 'The ads, the AI avatars, the website and portal, the math and the price, in a feed you can get through before the call.',
  robots: 'noindex, nofollow',
  alternates: { canonical: '/educational-library' },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: '/educational-library',
    siteName: 'Nexli',
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#020617',
};

export default function EducationalLibraryPage() {
  return (
    <>
      {/* globals.css gives html AND body overflow-x: hidden, which makes body
          a scroll container that never scrolls, so position: sticky (the top
          bar, the call-prep checklist) scrolled away with the page. clip
          still stops sideways scrolling, without making a scroll container.
          This page only; the rule goes when the page does. */}
      <style>{'html,body{overflow-x:clip}'}</style>
      <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
        <LibraryFeed topics={TOPICS} circles={STORIES} lead={FEED_LEAD} posts={POSTS} groups={QUESTION_GROUPS} questions={QUESTIONS} />
      </Suspense>
    </>
  );
}
