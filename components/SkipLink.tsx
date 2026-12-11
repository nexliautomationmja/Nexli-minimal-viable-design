// "Skip to main content": the first thing a keyboard user tabs to on every
// page (WCAG 2.4.1, Bypass Blocks). Hidden until it has focus, then shown
// above the navbar. It jumps to the <main id="main-content"> that
// components/SiteMain.tsx (or a firm site's own FirmSitePage) renders.

export default function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-slate-950 focus:shadow-2xl focus:outline-none focus:ring-4 focus:ring-cyan-400"
    >
      Skip to main content
    </a>
  );
}
