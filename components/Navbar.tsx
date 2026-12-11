'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, Sun, Moon, Mail, Check } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { useBooking } from './QualificationProvider';

const VIEW_TO_PATH: Record<string, string> = {
  home: '/',
  portfolio: '/portfolio',
  services: '/rainmaker',
  guides: '/guides',
  blog: '/blog',
  about: '/about',
  guide: '/free-guide',
  aiAutomations: '/ai-automations',
  clientDashboard: '/client-dashboard',
  privacy: '/privacy',
  terms: '/terms',
};

const PATH_TO_VIEW: Record<string, string> = Object.fromEntries(
  Object.entries(VIEW_TO_PATH).map(([k, v]) => [v, k])
);

// Routes where the navbar should be completely hidden (dedicated funnels)
const HIDDEN_NAV_ROUTES = ['/vslfunnel'];

type NavLink = { label: string; view: string; href?: string };

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { openBooking } = useBooking();
  const pathname = usePathname();

  const handleEmailClick = useCallback(() => {
    navigator.clipboard.writeText('mail@nexli.net');
    window.location.href = 'mailto:mail@nexli.net';
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  }, []);

  // Hide navbar entirely on dedicated funnel pages
  if (HIDDEN_NAV_ROUTES.includes(pathname)) return null;

  // Derive currentView from pathname (nested routes highlight their section)
  const currentView =
    PATH_TO_VIEW[pathname] ||
    (pathname.startsWith('/guides') ? 'guides' : pathname.startsWith('/blog') ? 'blog' : pathname.startsWith('/portfolio') ? 'portfolio' : 'home');

  const navLinks: NavLink[] = [
    { label: 'Rainmaker™', view: 'services' },
    { label: 'Portfolio', view: 'portfolio' },
    { label: 'AI Automations', view: 'aiAutomations' },
    { label: 'Dashboard', view: 'clientDashboard' },
  ];

  const closeMenu = () => setIsOpen(false);

  const isActive = (link: NavLink) => link.view === currentView && link.view !== 'home';

  // Real anchors so crawlers (and AI search bots, which do not run JS) can follow the nav.
  const renderNavLink = (link: NavLink, className: string, children: React.ReactNode) =>
    link.href ? (
      <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" onClick={closeMenu} className={className}>
        {children}
      </a>
    ) : (
      <Link key={link.label} href={VIEW_TO_PATH[link.view] || '/'} onClick={closeMenu} className={className}>
        {children}
      </Link>
    );

  // The current page's link: readable on the navbar in either theme (WCAG 1.4.3).
  const activeText = theme === 'dark' ? 'text-blue-400' : 'text-blue-700';
  const logoClass = `flex items-center gap-2 group cursor-pointer backdrop-blur-md rounded-full border no-underline transition-colors duration-300 ${theme === 'dark'
    // Dark enough that the white wordmark reads over a light page too (WCAG 1.4.3).
    ? 'bg-[#020617]/70 border-white/5'
    : 'bg-[var(--glass-bg)] border-[var(--glass-border)]'
    }`;

  const LogoMark: React.FC<{ id: string; sizeClass: string }> = ({ id, sizeClass }) =>
    theme === 'dark' ? (
      <svg className={sizeClass} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id={id} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB"></stop>
            <stop offset="100%" stopColor="#06B6D4"></stop>
          </linearGradient>
        </defs>
        <path d="M4 36L20 24L4 12L4 20L12 24L4 28L4 36Z" fill="#2563EB"></path>
        <path d="M12 36L28 24L12 12L12 18L18 24L12 30L12 36Z" fill={`url(#${id})`}></path>
        <path d="M20 36L44 24L20 12L20 18L32 24L20 30L20 36Z" fill="#06B6D4"></path>
      </svg>
    ) : (
      <img src="/logos/icon-light.svg" alt="Nexli" className={sizeClass} />
    );

  return (
    <header>
      {/* Desktop Logo - Top Left */}
      <div className="fixed top-8 left-8 z-[110] hidden md:block">
        <Link href="/" aria-label="Nexli home" className={`${logoClass} px-4 py-2`}>
          <LogoMark id="logo-grad-nav" sizeClass="w-8 h-8" />
          <span className="text-xl font-black tracking-tighter text-[var(--text-main)]" style={{ fontFamily: "'Syne', sans-serif" }}>NEXLI</span>
        </Link>
      </div>

      {/* Floating Center Nav - Combined for Desktop and Mobile Expansion */}
      <div className="fixed top-6 md:top-8 left-1/2 -translate-x-1/2 z-[100] w-[90%] md:w-max">
        <motion.nav
          aria-label="Main"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "circOut" }}
          className={`glass-nav flex flex-col md:flex-row items-center p-2 gap-2 md:gap-6 rounded-[2rem] md:rounded-full shadow-2xl px-4 md:px-6 transition-all duration-500 overflow-hidden ${isOpen ? 'max-h-[500px]' : 'max-h-[64px] md:max-h-none'}`}
        >
          {/* Main Bar (Items visible at all times) */}
          <div className="w-full flex items-center justify-between md:justify-start gap-4 md:gap-6">

            {/* Mobile Logo Identification */}
            <Link href="/" aria-label="Nexli home" onClick={closeMenu} className={`${logoClass} flex md:hidden px-3 py-1.5`}>
              <LogoMark id="logo-grad-mobile" sizeClass="w-6 h-6" />
              <span className="text-sm font-black tracking-tighter text-[var(--text-main)]" style={{ fontFamily: "'Syne', sans-serif" }}>NEXLI</span>
            </Link>

            {/* Desktop Links (Hidden on mobile) */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) =>
                renderNavLink(
                  link,
                  `text-sm tracking-tight transition-all bg-transparent border-none p-0 px-3 py-1 rounded-full flex items-center gap-1.5 no-underline ${isActive(link)
                    ? `${activeText} bg-blue-500/10 font-bold`
                    : 'text-[var(--text-muted)] font-semibold hover:text-[var(--text-main)]'
                  }`,
                  <>
                    {link.label}
                  </>
                )
              )}
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              {/* Email Button */}
              <button
                onClick={handleEmailClick}
                className="relative p-2 rounded-full bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all duration-300"
                aria-label="Email us"
              >
                {emailCopied ? <Check size={18} className="text-green-500" /> : <Mail size={18} />}
              </button>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all duration-300"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  openBooking();
                }}
                className="bg-blue-600 text-white px-4 md:px-6 py-2 md:py-2.5 rounded-full text-[10px] md:text-sm font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                See If You Qualify
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2 rounded-full text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
                aria-controls="site-mobile-menu"
              >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Expanded Mobile Menu */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                id="site-mobile-menu"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="w-full flex md:hidden flex-col pt-4 pb-4 border-t border-[var(--glass-border)]"
              >
                {navLinks.map((link) =>
                  renderNavLink(
                    link,
                    `flex items-center justify-between py-3.5 px-2 rounded-xl text-left transition-colors no-underline ${isActive(link)
                      ? `bg-blue-500/10 ${activeText} font-bold text-lg`
                      : 'text-[var(--text-main)] text-base font-semibold'
                    }`,
                    <>
                      <span className="flex items-center gap-2">
                        {link.label}
                      </span>
                      <ChevronRight size={16} className="text-[var(--text-muted)] opacity-50" />
                    </>
                  )
                )}

                {/* Email / Get in Touch */}
                <button
                  onClick={handleEmailClick}
                  className="flex items-center justify-between py-3.5 px-2 rounded-xl text-left transition-colors mt-2 border-t border-[var(--glass-border)] pt-4"
                >
                  <div className="flex items-center gap-3">
                    <Mail size={16} className="text-blue-500" />
                    <span className="text-[var(--text-main)] text-base font-semibold">
                      {emailCopied ? 'Copied!' : 'mail@nexli.net'}
                    </span>
                  </div>
                  {emailCopied
                    ? <Check size={16} className="text-green-500" />
                    : <ChevronRight size={16} className="text-[var(--text-muted)] opacity-50" />
                  }
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>
      </div>
    </header>
  );
};

export default Navbar;
