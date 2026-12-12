'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import SocialDock from './SocialDock';
import CardLogos from './legal/CardLogos';
import PolicyLinks from './legal/PolicyLinks';
import { useIsFirmSite } from '../lib/use-is-firm-site';

// Routes where the footer should be completely hidden (dedicated funnels).
// /roas-calculator carries its own footer (disclaimer + one CTA).
const HIDDEN_FOOTER_ROUTES = ['/vslfunnel', '/profit-calculator', '/roas-calculator'];

const Footer: React.FC = () => {
  const { theme } = useTheme();
  const pathname = usePathname();
  // A client firm's website, on nexli.net/sites/... OR the firm's own
  // domain. The pathname check below only caught the first: on the firm's
  // domain the pathname is "/", so this footer — Nexli's address, phone,
  // policies and card marks — was rendering under the firm's site.
  const isFirmSite = useIsFirmSite();

  // Hide footer on dedicated funnel pages to remove exit paths
  // The retired Firm Foundation pages (/foundation, /foundation/start,
  // /foundation/preview) used to be listed here; they all redirect to
  // /agency now (next.config.ts).
  if (
    isFirmSite ||
    HIDDEN_FOOTER_ROUTES.includes(pathname) ||
    pathname.startsWith('/sites') ||
    pathname === '/demo-opt-in' ||
    // Exact '/demo' plus the '/demo/' prefix, so a future unrelated route
    // beginning with those letters is not swept up.
    pathname === '/demo' ||
    pathname.startsWith('/demo/') ||
    pathname === '/advisory-pricing' ||
    pathname.startsWith('/advisory-pricing/') ||
    // The belief-angle VSLs. Top-level routes so the ad URL is short, which
    // is why they need naming here at all — their three siblings under
    // /advisory-pricing/ are covered by the prefix above. THIS LIST AND
    // THE NAVBAR'S ARE SEPARATE AND HAVE DRIFTED BEFORE: a fourth angle has to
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
    // /pitch, the Agency Pitch Deck. Same as the navbar's list.
    pathname === '/pitch' ||
    pathname.startsWith('/pitch/') ||
    // /ai-avatars, the AI avatar pitch deck. Same as the navbar's list.
    pathname === '/ai-avatars' ||
    pathname.startsWith('/ai-avatars/') ||
    // /educational-library. Its own footer line. Same as the navbar's list.
    pathname === '/educational-library' ||
    // /book, the calendar for a firm that already qualified. Same as the
    // navbar's list.
    pathname === '/book' ||
    // /tax-planning-tool. Same as the navbar's list.
    pathname === '/tax-planning-tool' ||
    // The ROAS funnel (/roas, /roas/watch). Each carries its own
    // disclaimer. Same as the navbar's list.
    pathname === '/roas' ||
    pathname.startsWith('/roas/') ||
    pathname === '/agency' ||
    pathname.startsWith('/agency/') ||
    pathname === '/better-clients' ||
    pathname.startsWith('/better-clients/') ||
    pathname === '/systems' ||
    pathname.startsWith('/systems/') ||
    pathname === '/acquisition' ||
    pathname.startsWith('/acquisition/') ||
    // The Accelerator funnel. Same reasoning as the navbar: the landing
    // page is crawlable, but a sitemap of eleven other pages under a free
    // offer is eleven ways to not fill in the form.
    pathname === '/accelerator' ||
    pathname.startsWith('/accelerator/')
  )
    return null;

  return (
    <footer className="py-20 border-t border-[var(--glass-border)] bg-[var(--footer-bg)] relative overflow-hidden transition-colors duration-300">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,var(--accent-glow)_0%,transparent_50%)]" />
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-12">
          <Link
            href="/"
            className="flex items-center gap-3 no-underline group cursor-pointer"
          >
            {theme === 'dark' ? (
              <svg className="w-10 h-10" viewBox="0 0 48 48" fill="none">
                <defs>
                  <linearGradient id="logo-grad-footer" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563EB"></stop>
                    <stop offset="100%" stopColor="#06B6D4"></stop>
                  </linearGradient>
                </defs>
                <path d="M4 36L20 24L4 12L4 20L12 24L4 28L4 36Z" fill="#2563EB"></path>
                <path d="M12 36L28 24L12 12L12 18L18 24L12 30L12 36Z" fill="url(#logo-grad-footer)"></path>
                <path d="M20 36L44 24L20 12L20 18L32 24L20 30L20 36Z" fill="#06B6D4"></path>
              </svg>
            ) : (
              <img
                src="/logos/icon-light.svg"
                alt="Nexli"
                className="w-10 h-10"
              />
            )}
            <span className="text-3xl font-black tracking-tighter text-[var(--text-main)]" style={{ fontFamily: "'Syne', sans-serif" }}>NEXLI</span>
          </Link>
          {/* Every profile in lib/site.ts SOCIAL, linked rel="me". */}
          <SocialDock />
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-[var(--text-muted)] text-[10px] font-black uppercase tracking-[0.2em]">
            <Link
              href="/rainmaker"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              Rainmaker
            </Link>
            <Link
              href="/guides"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              Guides
            </Link>
            <Link
              href="/blog"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              Blog
            </Link>
            <Link
              href="/portfolio"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              Portfolio
            </Link>
            <Link
              href="/ai-avatars"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              AI Avatars
            </Link>
            <Link
              href="/about"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              About
            </Link>
            <a
              href="https://portal.nexli.net/portal"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-500 transition-colors uppercase tracking-[0.2em]"
            >
              Client Portal
            </a>
            <div className="text-green-500/50 flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
              A2P COMPLIANT
            </div>
          </div>
          <div className="text-[var(--text-muted)] text-[10px] font-black uppercase tracking-[0.2em]">
            © 2026 Nexli Automation LLC. High-End Automation for Elite Advisors.
          </div>
        </div>

        {/* Policies, business details and card marks: what a card processor's
            underwriter looks for at the foot of every page. Privacy and Terms
            moved down here from the row above so all the policies sit
            together. */}
        <div className="mt-12 pt-8 border-t border-[var(--glass-border)] flex flex-col md:flex-row justify-between items-center gap-6">
          <PolicyLinks align="start" />
          <CardLogos className="justify-center md:justify-end flex-shrink-0" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
