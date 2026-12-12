'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import { useIsFirmSite } from '../lib/use-is-firm-site';

export default function ConditionalNavbar() {
  const pathname = usePathname();
  const isFirmSite = useIsFirmSite();

  // A client firm's website. On the firm's own domain the pathname is "/",
  // so the '/sites' check further down never fired there and Nexli's navbar
  // rendered on top of the firm's site. See lib/use-is-firm-site.ts.
  if (isFirmSite) return null;

  // Don't show navbar on funnel pages (covers all /vslfunnel* variants
  // and the whole /demo-opt-in -> /demo demo funnel)
  if (
    pathname === '/revenuecalc' ||
    pathname === '/roas-calculator' ||
    // The ROAS funnel for firms already spending on Meta (Marcel,
    // 2026-12-11): /roas, the calculator, and /roas/watch, its video and
    // calendar. Same as the Footer's list.
    pathname === '/roas' ||
    pathname.startsWith('/roas/') ||
    // Prefix, so the -b variant is covered too, same shape as /vslfunnel.
    pathname.startsWith('/booking-confirmed') ||
    pathname === '/qualify' ||
    pathname === '/thank-you' ||
    pathname === '/profit-calculator' ||
    pathname === '/demo-opt-in' ||
    pathname.startsWith('/vslfunnel') ||
    pathname.startsWith('/sites') ||
    // The demo funnel: /demo itself and every step under it. Written as an
    // exact match plus a '/demo/' prefix so a future route that merely starts
    // with the letters (e.g. /demo-reel) keeps its navbar.
    pathname === '/demo' ||
    pathname.startsWith('/demo/') ||
    // The advisory funnel, same exact-plus-prefix shape.
    pathname === '/advisory-pricing' ||
    pathname.startsWith('/advisory-pricing/') ||
    // The belief-angle VSLs. Top-level routes so the ad URL is short, which
    // is why they need naming here at all — their three siblings under
    // /advisory-pricing/ are covered by the prefix above. THIS LIST AND
    // FOOTER'S ARE SEPARATE AND HAVE DRIFTED BEFORE: a fourth angle has to
    // be added to both.
    // Exact match plus the '/<angle>/' prefix, because each angle now owns
    // its whole funnel — /systems/qualify, /systems/call and
    // /systems/next-steps all have to lose the chrome too. Before the
    // restructure those steps sat under '/advisory-pricing/' and were
    // covered by the prefix above; exact matches alone would have put the
    // navbar and footer back on nine funnel pages.
    // Candor, the pre-call AI tool. Its own chrome, same as the funnel pages.
    pathname === '/candor' ||
    pathname.startsWith('/candor/') ||
    // /math, the See the Math sales-call deck. Full-screen slides with
    // their own chrome; the site nav would sit on top of every one of them.
    pathname === '/math' ||
    pathname.startsWith('/math/') ||
    // /pitch, the Agency Pitch Deck Marcel presents on sales calls. Same
    // deck chrome as /math.
    pathname === '/pitch' ||
    pathname.startsWith('/pitch/') ||
    // /ai-avatars, the AI avatar pitch deck and each avatar's page. Same
    // deck chrome as /math: just the logo, no way out but the CTA.
    pathname === '/ai-avatars' ||
    pathname.startsWith('/ai-avatars/') ||
    // /educational-library, the feed booked prospects binge before the
    // call. Its own top bar, like an app; same as the Footer's list.
    pathname === '/educational-library' ||
    // /book, the calendar for a firm that already qualified. A funnel step
    // like /agency/call, so the same bare chrome.
    pathname === '/book' ||
    // /tax-planning-tool, the estimator firms send their own prospects.
    // It carries the firm's name, not Nexli's; same as the Footer's list.
    pathname === '/tax-planning-tool' ||
    pathname === '/agency' ||
    pathname.startsWith('/agency/') ||
    pathname === '/better-clients' ||
    pathname.startsWith('/better-clients/') ||
    pathname === '/systems' ||
    pathname.startsWith('/systems/') ||
    pathname === '/acquisition' ||
    pathname.startsWith('/acquisition/') ||
    // The Accelerator funnel. The landing page is crawlable and the inner
    // steps are not, but that is a robots question — every page here is
    // still a funnel page, and a funnel page with the site nav on it is
    // five ways out of a page with one job.
    pathname === '/accelerator' ||
    pathname.startsWith('/accelerator/')
  ) {
    return null;
  }

  return <Navbar />;
}
