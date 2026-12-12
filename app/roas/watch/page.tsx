// ---------------------------------------------------------------------------
// /roas/watch: the ROAS funnel's video and calendar (lib/roas-funnel), for a
// firm /roas qualified. Daniela's agency video, then "See If Your Firm
// Qualifies", the value stack with its one investment question, and the
// Bottleneck Analysis calendar.
//
// ?sent=1 (how /roas sends them here) puts "your ROAS calculator is on its
// way" across the top. Read here on the server, so the bar is in the first
// paint and nothing moves when the page loads.
//
// NOINDEX and in no sitemap: it is a step of an ad funnel, reached from the
// three questions at /roas. Anyone with the link can still watch it; nothing
// here is secret, the video says the price.
// ---------------------------------------------------------------------------
import type { Metadata } from 'next';
import { socialMeta } from '@/lib/seo';
import { ROAS_FUNNEL_SENT_PARAM } from '@/lib/roas-funnel';
import RoasWatchClient from './watch-client';

const TITLE = 'Your ads already work. They’re attracting the wrong owner. | Nexli';
const DESCRIPTION =
  'For CPA firms already spending on Meta: how to turn the same ad spend into calls with owners who pay for planning.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  ...socialMeta({ title: TITLE, description: DESCRIPTION, path: '/roas/watch' }),
};

export default async function RoasWatchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sent = (await searchParams)[ROAS_FUNNEL_SENT_PARAM] === '1';
  return <RoasWatchClient sent={sent} />;
}
