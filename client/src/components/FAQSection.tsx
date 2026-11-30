import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'What is Serene and how does it help?',
    a: 'Serene is an empathetic, non-clinical mental wellness companion designed for students and young professionals. It provides accessible, science-informed practices—such as box breathing, mood reflection, and micro-habits—to help you build grounded daily presence.'
  },
  {
    q: 'Are my journal reflections truly private?',
    a: 'Yes, completely. Every gratitude journal entry is encrypted at rest using server-side AES-256-GCM encryption with unique initialization vectors and authentication tags. We never sell data, display ads, or use third-party trackers.'
  },
  {
    q: 'Can Serene replace clinical therapy or medical advice?',
    a: 'No. Serene is an educational, self-reflection and lifestyle tool. It does not provide medical diagnoses, clinical treatment plans, or psychotherapy. If you need professional care, we encourage reaching out to a licensed counselor or using our crisis helplines.'
  },
  {
    q: 'How does the Calming Soundscape Player generate sound?',
    a: 'Our soundscape player uses the browser’s native Web Audio API to synthesize acoustic pink noise, ocean wave oscillators, and harmonic resonant filters in real-time on your device, without requiring large audio streaming downloads.'
  },
  {
    q: 'Can I export or delete all of my stored data?',
    a: 'Absolutely. In accordance with strict privacy principles, you can download a complete JSON export of your profile, moods, habits, and decrypted journals, or permanently delete your account and all associated records with one click.'
  }
];

export const FAQSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-serene-teal/30 bg-serene-teal/10 px-4 py-1.5 text-xs font-medium text-serene-teal mb-3">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Gentle Answers</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3.5">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;

            return (
              <div
                key={idx}
                className="rounded-3xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark overflow-hidden backdrop-blur-xl transition"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between p-6 text-left"
                >
                  <span className="font-serif text-lg font-medium text-slate-800 dark:text-slate-100">
                    {faq.q}
                  </span>
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
                    <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="px-6 pb-6 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-white/5 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
