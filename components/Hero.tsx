'use client';
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp, Receipt, Users, Droplets } from 'lucide-react';
import { useBooking } from './QualificationProvider';

const Hero: React.FC = () => {
  const { openBooking } = useBooking();
  return (
    <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center pt-20 md:pt-24 pb-0 overflow-hidden bg-[var(--bg-main)]">
      {/* Cinematic Video Background - Seamlessly Blended */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {/* Topography Matching Layer: Dimming to ensure text contrast */}
        <div className="absolute inset-0 bg-[var(--bg-main)]/40 dark:bg-[#020617]/40 z-20" />

        {/* The 3D Animated Video - Responsive */}
        <div className="w-full h-full relative">
          {/* Desktop Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="hidden md:block w-full h-full object-cover mix-blend-screen dark:mix-blend-screen opacity-90 scale-105"
          >
            <source src="https://pub-30ba0dacbf5d436998d690d6fc971433.r2.dev/videos/hero-video.mp4" type="video/mp4" />
          </video>

          {/* Mobile Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="block md:hidden w-full h-full object-cover mix-blend-screen dark:mix-blend-screen opacity-95"
          >
            <source src="https://pub-30ba0dacbf5d436998d690d6fc971433.r2.dev/videos/hero-video-mobile.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Professional Edge Blending (Top & Bottom Vignettes) */}
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-[var(--bg-main)] to-transparent z-30" />
        <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-[var(--bg-main)] to-transparent z-30" />

        {/* Outer Vignette for focal focus */}
        <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(2,6,23,0.5)] dark:shadow-[inset_0_0_150px_rgba(2,6,23,1)] z-30" />
      </div>

      {/* Hero Content Section - Layered on Top */}
      <div className="max-w-4xl mx-auto px-6 w-full flex flex-col items-center text-center relative z-40">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-4 mb-8 md:mb-10 px-5 py-2.5 rounded-full bg-blue-500/5 border border-blue-500/10 backdrop-blur-md shadow-[0_0_30px_rgba(59,130,246,0.05)]"
        >
          {/* Avatar Stack */}
          <div className="flex -space-x-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative">
                <div className="w-8 h-8 rounded-full border-2 border-[var(--bg-main)] overflow-hidden">
                  <img
                    src={`/Founder Photos/Founder ${i}.webp`}
                    alt={`Active Searcher ${i}`}
                    className="w-full h-full object-cover object-[center_20%]"
                  />
                </div>
                {/* Pulsing Status Dot */}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[var(--bg-main)]">
                  <motion.span
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
                    className="absolute inset-0 bg-green-400 rounded-full"
                  />
                </span>
              </div>
            ))}
          </div>

          <span className="text-white text-[10px] md:text-sm font-bold tracking-tight">
            Every 8 seconds, a high-net-worth client searches for a CPA online.
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="text-white mb-6 md:mb-8 text-[28px] sm:text-5xl md:text-5xl font-bold tracking-tight px-4 leading-[1.2] md:leading-[1.1] text-balance"
        >
          Tax Prep Clients <span className="text-blue-500">Argue Over the Invoice</span>.<br />
          Strategy Clients <span className="text-blue-500">Thank You for Sending It</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="text-white text-base md:text-2xl font-bold max-w-2xl mb-10 md:mb-12 drop-shadow-lg px-4"
        >
          We build the Digital Rainmaker System, then run ads to it &mdash; so the clients bleeding six figures in taxes land on your calendar.
        </motion.p>

        {/*
          Trust signals.

          These used to read "No Annual Contracts / Month-to-Month / Cancel
          Anytime". The engagement does have a contract and is not month to
          month, so two of the three were simply untrue — and they are the
          first thing on the page, which is the worst place to be wrong.
          "Cancel Anytime" went too: the engagement has a six-month minimum
          initial term, so notice given in month two does not end the billing
          until month six. What is left is what we can stand behind without a
          footnote.

          TWO, NOT THREE. "Built In 10-14 Days" was removed - it is a delivery
          promise made before anyone has told us what they already have. The
          build is AGENCY_LAUNCH_WINDOW (7 to 14 days) once we have the
          client's materials, 30 at the outside, which is what the engagement
          letter says (lib/agency-offer, 2026-12-11). A range on
          the homepage that the signed document contradicts is the one kind
          of mismatch that can actually be held against the firm.
        */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mb-8 md:mb-10"
        >
          {[
            { Icon: Receipt, text: 'No Hidden Fees' },
            { Icon: Users, text: 'US-Based CPA Firms Only' },
          ].map((item) => (
            <span
              key={item.text}
              className="flex items-center gap-1.5 text-white/60 text-xs md:text-sm font-medium"
            >
              <item.Icon size={14} className="text-blue-400 md:w-4 md:h-4" />
              {item.text}
            </span>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-5 w-auto"
        >
          <button
            onClick={openBooking}
            className="flex items-center justify-center gap-2 md:gap-3 bg-blue-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-full text-sm font-bold md:font-bold hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-blue-600/20 group backdrop-blur-sm"
          >
            See If You Qualify
            <ArrowRight size={16} className="md:size-[18px] group-hover:translate-x-1 transition-transform" />
          </button>
          <Link
            href="/rainmaker"
            className="relative flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 rounded-full text-sm font-bold text-blue-400 overflow-hidden hover:scale-[1.02] active:scale-[0.98] transition-transform group cursor-pointer border-none bg-transparent no-underline"
          >
            {/* Shimmer border effect */}
            <span className="absolute inset-0 overflow-hidden rounded-full">
              <span
                className="absolute inset-[-100%] animate-[shimmer_3s_linear_infinite]"
                style={{
                  background: 'conic-gradient(from 90deg at 50% 50%, #3b82f6 0%, transparent 50%, transparent 75%, #06b6d4 100%)'
                }}
              />
            </span>
            {/* Inner background */}
            <span className="absolute inset-[1.5px] rounded-full bg-black/80 backdrop-blur-md" />
            {/* Content */}
            <span className="relative z-10 flex items-center gap-2 md:gap-3">
              <Droplets size={16} className="md:size-[18px]" />
              Rainmaker System
            </span>
          </Link>
        </motion.div>
      </div>

    </section>
  );
};

export default Hero;
