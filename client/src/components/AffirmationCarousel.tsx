import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { api } from '../api/apiClient';

const FALLBACK_AFFIRMATIONS = [
  { text: "You are allowed to take up space exactly as you are.", category: "Self-Compassion" },
  { text: "Your worth is not measured by your productivity today.", category: "Peace" },
  { text: "Breathing in calm, releasing what is not mine to carry.", category: "Mindfulness" },
  { text: "It is okay to rest without earning it first.", category: "Self-Care" },
  { text: "One gentle step at a time is more than enough.", category: "Hope" },
  { text: "You have survived all of your hardest days so far.", category: "Resilience" }
];

export const AffirmationCarousel: React.FC = () => {
  const [affirmations, setAffirmations] = useState(FALLBACK_AFFIRMATIONS);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchAffirmations = async () => {
      try {
        const res = await api.get('/content/affirmations');
        if (res.data?.affirmations?.length > 0) {
          setAffirmations(res.data.affirmations);
        }
      } catch {
        // Fallback already set
      }
    };
    fetchAffirmations();
  }, []);

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % affirmations.length);
  };

  const handlePrev = () => {
    setCurrentIndex(prev => (prev - 1 + affirmations.length) % affirmations.length);
  };

  const current = affirmations[currentIndex] || FALLBACK_AFFIRMATIONS[0];

  return (
    <section className="relative py-16 px-4 sm:px-8 overflow-hidden">
      <div className="mx-auto max-w-3xl text-center">
        <div className="relative rounded-3xl border border-serene-lavender/30 bg-gradient-to-br from-serene-lavender/10 via-white/50 to-serene-teal/10 dark:from-serene-lavender/5 dark:via-serene-surfaceDark/70 dark:to-serene-teal/5 p-8 sm:p-12 shadow-xl backdrop-blur-2xl">
          <Quote className="mx-auto h-8 w-8 text-serene-lavender/40 mb-4" />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="min-h-[90px] flex flex-col justify-center"
            >
              <p className="font-serif text-2xl sm:text-3xl font-normal leading-relaxed text-slate-800 dark:text-slate-100">
                "{current.text}"
              </p>
              <span className="mt-3 text-xs uppercase tracking-widest font-semibold text-serene-lavender">
                {current.category}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Arrows */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              onClick={handlePrev}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/60 dark:border-white/10 bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-white transition"
              aria-label="Previous affirmation"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-1.5">
              {affirmations.slice(0, 6).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex % 6 ? 'w-6 bg-serene-lavender' : 'w-1.5 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={handleNext}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/60 dark:border-white/10 bg-white/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-white transition"
              aria-label="Next affirmation"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
