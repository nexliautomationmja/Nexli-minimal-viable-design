// ---------------------------------------------------------------------------
// "Open the ROAS calculator", in the calculator's own look (Marcel,
// 2026-11-29): its blue-to-cyan button fill, inside the spinning rainbow
// rim of its workbook card (RimCard's RAINMAKER_CONIC on .rim-spin, the
// site's shimmer). The rim holds still for reduced motion with every other
// .rim-spin.
//
// On /booking-confirmed-b, for bookings from the Agency VSL, whose booking
// includes the calculator (vslIncludesRoasCalculator in lib/advisory-config).
// A new tab, so the confirmation page stays where they left it.
// ---------------------------------------------------------------------------
import { ArrowRight, Calculator } from 'lucide-react';
import { RAINMAKER_CONIC } from '@/components/TransformationCards';
import { ROAS_CALCULATOR_PATH } from '@/lib/advisory-config';

export default function RoasCalculatorButton({ className = '' }: { className?: string }) {
  return (
    <a
      href={ROAS_CALCULATOR_PATH}
      target="_blank"
      rel="noopener"
      className={`group relative isolate inline-flex overflow-hidden rounded-full p-[2px] no-underline shadow-lg shadow-blue-500/30 transition-transform hover:scale-[1.02] active:scale-[0.98] ${className}`}
    >
      <span
        aria-hidden="true"
        className="rim-spin pointer-events-none absolute inset-[-200%]"
        style={{ background: RAINMAKER_CONIC }}
      />
      <span
        aria-hidden="true"
        className="rim-spin pointer-events-none absolute inset-[-200%] opacity-50 blur-md"
        style={{ background: RAINMAKER_CONIC }}
      />
      <span className="relative z-10 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 px-5 py-2.5 text-sm font-bold text-white [text-shadow:0_1px_2px_rgba(2,6,23,0.35)] sm:px-6 sm:py-3 sm:text-[15px]">
        <Calculator size={17} className="shrink-0" aria-hidden="true" />
        Open the ROAS calculator
        <ArrowRight size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </a>
  );
}
