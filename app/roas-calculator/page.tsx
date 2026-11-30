// ---------------------------------------------------------------------------
// /roas-calculator — a free tool and lead magnet for CPA firm owners.
//
// A copy of the ROAS calculator spreadsheet Marcel was given (B2C, B2B and
// its Benchmarks tab), in Nexli's visual language. The math lives in
// lib/roas-calc.ts and follows the sheet, not Nexli's own benchmarks.
//
// Public and indexed, unlike /tax-planning-tool: it is meant to be found.
// The site navbar and footer are suppressed in ConditionalNavbar and Footer,
// same as /revenuecalc: one page, one job.
// ---------------------------------------------------------------------------
import type { Metadata, Viewport } from 'next';
import { socialMeta } from '@/lib/seo';
import RoasCalculator from './roas-client';

// For CPA firms running ads without knowing their numbers (Marcel, 2026-11-29).
const TITLE = 'Free ROAS Calculator for CPA Firms Running Ads | Nexli';
const DESCRIPTION =
  'Know your ad numbers before you spend another dollar. For a tax planning offer: cost per lead, cost per booked call, show and close rates, clients, revenue, ROAS and break-even, best to worst case, against VSL and webinar benchmarks.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/roas-calculator' },
  ...socialMeta({ title: TITLE, description: DESCRIPTION, path: '/roas-calculator' }),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#020617',
};

export default function RoasCalculatorPage() {
  return <RoasCalculator />;
}
