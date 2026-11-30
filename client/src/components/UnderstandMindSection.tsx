import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Moon, Zap, UserX, Compass, ShieldAlert, ChevronDown } from 'lucide-react';

interface MindCard {
  id: string;
  title: string;
  icon: React.ReactNode;
  summary: string;
  tips: string[];
  affirmation: string;
}

const MIND_CARDS: MindCard[] = [
  {
    id: 'stress',
    title: 'Stress & Overwhelm',
    icon: <Zap className="h-5 w-5 text-amber-400" />,
    summary: "Stress is your body's survival mechanism sounding an alarm. When life demands outpace current nervous capacity, simple grounding resets the threat response.",
    tips: [
      'Practice 2-minute physiological sighs (double inhale, long slow exhale).',
      'Name 5 physical objects you can touch to ground yourself in the room.',
      'Drop your shoulders and unlock your jaw right this second.'
    ],
    affirmation: 'I am safe to pause; urgent does not always mean important.'
  },
  {
    id: 'anxiety',
    title: 'Anxiety & Racing Thoughts',
    icon: <Compass className="h-5 w-5 text-serene-lavender" />,
    summary: 'Anxiety lives in catastrophic future projections. Acknowledging racing thoughts without resisting them allows the emotional wave to naturally crest and subside.',
    tips: [
      'Ask yourself: "Is this happening right now, or inside my mind?"',
      'Hold a cold glass of water to activate your parasympathetic dive reflex.',
      'Write worries down on paper to release working memory overhead.'
    ],
    affirmation: 'My thoughts are passing weather; I am the vast, still sky.'
  },
  {
    id: 'sleep',
    title: 'Restless Sleep & Insomnia',
    icon: <Moon className="h-5 w-5 text-indigo-400" />,
    summary: 'Quality sleep is restorative repair. Blue light and late stimulation keep cortisol elevated when melatonin should be signaling serene rest.',
    tips: [
      'Dim ambient lights 45 minutes before bedtime to encourage melatonin.',
      'Keep bedroom temperature cool (around 18-20°C / 65-68°F).',
      'If awake past 20 minutes, get up and read a soothing book in soft light.'
    ],
    affirmation: 'My mind is safe to rest; tomorrow will take care of itself.'
  },
  {
    id: 'burnout',
    title: 'Burnout & Exhaustion',
    icon: <ShieldAlert className="h-5 w-5 text-rose-400" />,
    summary: 'Burnout is emotional, physical, and mental exhaustion caused by excessive and prolonged chronic output without adequate restorative rejuvenation.',
    tips: [
      'Define clear non-negotiable boundaries around personal evenings.',
      'Practice micro-rest: 3 minutes of silent stillness between meetings.',
      'Replace perfectionist standards with compassionate "good enough" milestones.'
    ],
    affirmation: 'Rest is not a reward I must earn; it is an essential right.'
  },
  {
    id: 'loneliness',
    title: 'Loneliness & Disconnection',
    icon: <UserX className="h-5 w-5 text-teal-400" />,
    summary: 'Feeling unseen or isolated can happen even in crowded rooms. Meaningful emotional wellness begins with learning to be a gentle, loving companion to yourself.',
    tips: [
      'Send a brief thoughtful voice note or message to an old friend.',
      'Spend time in shared public spaces like cozy libraries or local parks.',
      'Join interest-focused community workshops or volunteer initiatives.'
    ],
    affirmation: 'I am worthy of deep, compassionate belonging and connection.'
  },
  {
    id: 'self-esteem',
    title: 'Self-Esteem & Inner Critic',
    icon: <Brain className="h-5 w-5 text-serene-peach" />,
    summary: 'The harsh inner critic often adopts childhood fears or external expectations. Replacing judgment with compassionate curiosity builds resilient self-worth.',
    tips: [
      'Notice harsh self-talk and ask: "Would I say this to someone I love?"',
      'Celebrate tiny victories—like making your bed or resting on time.',
      'List 3 traits you appreciate about your character that cannot be measured.'
    ],
    affirmation: 'I accept myself wholeheartedly, exactly as I am evolving.'
  }
];

export const UnderstandMindSection: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section id="mind" className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-serene-lavender/30 bg-serene-lavender/10 px-4 py-1.5 text-xs font-medium text-serene-lavender mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Gentle Wisdom</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
            Understand Your Mind
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Demystifying common emotional landscapes with warm, practical, non-diagnostic guidance.
          </p>
        </div>

        {/* 6 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MIND_CARDS.map(card => {
            const isExpanded = expandedId === card.id;

            return (
              <motion.div
                key={card.id}
                layout
                className="rounded-3xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark p-6 shadow-lg backdrop-blur-xl transition hover:shadow-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80 dark:bg-slate-800 shadow-sm">
                    {card.icon}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">Practical Guide</span>
                </div>

                <h3 className="font-serif text-xl font-medium text-slate-800 dark:text-slate-100 mb-2">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {card.summary}
                </p>

                {/* Practical Tips */}
                <div className="border-t border-slate-200/50 dark:border-slate-800/80 pt-3 space-y-2">
                  <p className="text-[11px] font-semibold tracking-wide text-serene-lavender uppercase">
                    3 Gentle Practices
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {card.tips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-serene-teal mt-1.5 shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pocket Affirmation */}
                <div className="mt-4 rounded-xl bg-serene-lavender/10 p-3 text-[11px] text-slate-700 dark:text-slate-300 italic">
                  "{card.affirmation}"
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
