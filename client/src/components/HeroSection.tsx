import React from 'react';
import { motion } from 'framer-motion';
import { Wind, Compass, Sparkles, HeartHandshake } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';

interface HeroProps {
  onOpenBreathing: () => void;
  onOpenExplore: () => void;
}

export const HeroSection: React.FC<HeroProps> = ({ onOpenBreathing, onOpenExplore }) => {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center px-4 sm:px-8 pt-8 pb-16 overflow-hidden">
      {/* Background Soft Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 sm:h-[550px] sm:w-[550px] rounded-full bg-gradient-to-tr from-serene-lavender/30 via-serene-teal/20 to-serene-peach/25 blur-3xl pointer-events-none animate-breathe-slow" />
      <div className="absolute top-1/3 left-10 h-72 w-72 rounded-full bg-serene-teal/20 blur-3xl pointer-events-none animate-float-slow" />
      <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-serene-lavender/25 blur-3xl pointer-events-none animate-pulse-soft" />

      <div className="relative mx-auto max-w-4xl text-center">
        {/* Soft Welcoming Pill */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-serene-lavender/40 bg-serene-lavender/10 px-4 py-1.5 text-xs font-medium text-serene-lavender mb-6 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>A warm, non-clinical safe space</span>
        </motion.div>

        {/* Emotion-Centric Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-slate-800 dark:text-slate-100 leading-[1.12]"
        >
          Your mind deserves a <br className="hidden sm:inline" />
          <span className="italic bg-gradient-to-r from-serene-lavender via-serene-teal to-serene-peach bg-clip-text text-transparent">
            gentle place to land
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-6 text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-light"
        >
          Untangle racing thoughts, breathe with steady rhythms, and nurture small daily rituals. Built with care for students and young professionals.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#breathing"
            className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-serene-lavender to-serene-teal px-7 py-3.5 text-sm font-medium text-slate-900 shadow-lg shadow-serene-lavender/25 hover:shadow-xl hover:scale-105 transition duration-200"
          >
            <Wind className="h-4 w-4" />
            <span>Start Breathing</span>
          </a>

          <a
            href="#mind"
            className="flex items-center gap-2 rounded-full border border-slate-300 dark:border-white/15 bg-white/50 dark:bg-serene-surfaceDark/50 px-7 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-serene-surfaceDark/80 backdrop-blur-md transition"
          >
            <Compass className="h-4 w-4" />
            <span>Explore Sanctuary</span>
          </a>
        </motion.div>

        {/* Quick Highlights Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-xs text-slate-500 dark:text-slate-400"
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Free & Open Access</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-serene-lavender" />
            <span>AES-256 Encrypted Journals</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            <span>24/7 Tele-MANAS 14416 Support</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
