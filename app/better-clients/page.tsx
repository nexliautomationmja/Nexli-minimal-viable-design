// ---------------------------------------------------------------------------
// THE VSL — /better-clients, the only one since 2026-12-07 (Marcel).
//
// It was one of four VSLs feeding the same qualifier, each arguing against a
// different belief a firm owner already holds; this one goes after "I need
// more leads". The answer is that volume is the wrong axis — a book of $800
// returns is a race to the bottom no amount of lead flow wins.
//
// INDEXED since the other three were retired (they redirect here). It was
// noindex while /agency was the one that should rank, because four pages
// making the same offer is self-inflicted duplicate content; with one page
// left it takes /agency's place in robots and app/sitemap.ts.
//
// A TOP-LEVEL ROUTE, so the URL in the ad reads /better-clients rather than
// /advisory-pricing/better-clients. That costs two registrations that nesting would
// have given free: this path has to be added to BOTH ConditionalNavbar and
// Footer, or the page ships with the site navbar and footer wrapped around a
// funnel page. Those two lists are separate and have already drifted apart
// once, so when a fourth angle is added, add it to both.
// ---------------------------------------------------------------------------
import type { Metadata } from 'next';
import { preload } from 'react-dom';
import { socialMeta } from '@/lib/seo';
import { AGENCY_ENGAGEMENT_LOW, usd } from '@/lib/agency-offer';
import {
  BETTER_CLIENTS_VSL_MINUTES,
  BETTER_CLIENTS_VSL_POSTER,
  VSL_ANGLE_BETTER_CLIENTS,
  VSL_AUDIENCE_REVENUE,
} from '@/lib/advisory-config';
import BetterClientsVslClient from './better-clients-client';
import { isBeforeFilingSeason } from '@/lib/tax-year-deadline';

// The link preview matches the hero since the video became a training
// (Marcel, 2026-12-07).
const TITLE = `Why some firms get ${usd(AGENCY_ENGAGEMENT_LOW)}+ for a tax plan | Nexli`;
const DESCRIPTION =
  `A free ${BETTER_CLIENTS_VSL_MINUTES}-minute training for CPA firm owners doing ${VSL_AUDIENCE_REVENUE} a year: who pays for planning, how they choose a firm, and how to be that firm.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  alternates: { canonical: '/better-clients' },
  ...socialMeta({ title: TITLE, description: DESCRIPTION, path: '/better-clients' }),
};

// Rebuilt hourly so the top bar's season (isBeforeFilingSeason) is decided
// on today's date, not the deploy's: it switches itself off on 15 January.
export const revalidate = 3600;

export default function BetterClientsVslPage() {
  // The thumbnail is the biggest thing on the first screen, and the player
  // only asks for it once its script has loaded. Preloaded, it is on its
  // way with the HTML (a <link rel="preload"> in the head).
  preload(BETTER_CLIENTS_VSL_POSTER, { as: 'image', fetchPriority: 'high' });
  return <BetterClientsVslClient angle={VSL_ANGLE_BETTER_CLIENTS} seasonBar={isBeforeFilingSeason()} />;
}
