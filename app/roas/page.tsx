// ---------------------------------------------------------------------------
// /roas: the ROAS funnel's landing page, the ad's destination (Marcel,
// 2026-12-11; three questions since 12-12). Ad spend, revenue, name and
// email; a firm that fits goes on to /roas/watch with the calculator on its
// way by email, anyone else straight into /roas-calculator. See
// lib/roas-funnel.
//
// NOINDEX: an ad destination. /roas-calculator, the full spreadsheet, is
// the indexed calculator and is unchanged.
// ---------------------------------------------------------------------------
import type { Metadata, Viewport } from 'next';
import { socialMeta } from '@/lib/seo';
import RoasFunnelClient from './roas-funnel-client';

const TITLE = 'Free ROAS Calculator for CPA Firms on Meta | Nexli';
const DESCRIPTION =
  'Three quick questions and the ROAS calculator is yours: see what your Meta ads really return, best case to worst.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  ...socialMeta({ title: TITLE, description: DESCRIPTION, path: '/roas' }),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#020617',
};

export default function RoasFunnelPage() {
  return <RoasFunnelClient />;
}
