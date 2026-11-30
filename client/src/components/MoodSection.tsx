import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smile, Frown, Meh, Sun, Heart, Sparkles, Send, Lock, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import { DistressSafeguardModal } from './DistressSafeguardModal';

interface MoodOption {
  score: number;
  label: string;
  icon: string;
  color: string;
  defaultEmotion: string;
}

const MOODS: MoodOption[] = [
  { score: 1, label: 'Very Low', icon: '🌧️', color: 'text-indigo-400 border-indigo-400/30', defaultEmotion: 'Heavy' },
  { score: 2, label: 'Low', icon: '⛅', color: 'text-blue-400 border-blue-400/30', defaultEmotion: 'Tired' },
  { score: 3, label: 'Neutral', icon: '🍃', color: 'text-emerald-400 border-emerald-400/30', defaultEmotion: 'Balanced' },
  { score: 4, label: 'Good', icon: '🌸', color: 'text-rose-400 border-rose-400/30', defaultEmotion: 'Peaceful' },
  { score: 5, label: 'Joyful', icon: '✨', color: 'text-amber-400 border-amber-400/30', defaultEmotion: 'Radiant' }
];

export const MoodSection: React.FC = () => {
  const { user, promptAuthModal } = useAuth();
  const [selectedScore, setSelectedScore] = useState<number>(3);
  const [emotion, setEmotion] = useState('Balanced');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kindSuggestion, setKindSuggestion] = useState<string | null>(null);
  const [showDistress, setShowDistress] = useState(false);
  const [recentMoods, setRecentMoods] = useState<any[]>([]);

  const handleSelectMood = (mood: MoodOption) => {
    setSelectedScore(mood.score);
    setEmotion(mood.defaultEmotion);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      promptAuthModal('the Mood Check-in');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/moods', {
        score: selectedScore,
        emotion,
        note,
        tags: [emotion]
      });

      setKindSuggestion(res.data.suggestion);
      if (res.data.distressSafeguard) {
        setShowDistress(true);
      }
      setNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="mood" className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-serene-lavender/30 bg-serene-lavender/10 px-4 py-1.5 text-xs font-medium text-serene-lavender mb-3">
            <Heart className="h-3.5 w-3.5" />
            <span>Daily Emotion Check-in</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
            How is your heart feeling right now?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Honoring how you feel is the foundation of emotional wellness. Every mood is valid.
          </p>
        </div>

        {/* Glass Card */}
        <div className="relative rounded-3xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark p-6 sm:p-10 shadow-xl backdrop-blur-xl">
          {!user && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-slate-900/40 backdrop-blur-sm p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 dark:bg-white/10 text-white mb-3 shadow-lg">
                <Lock className="h-5 w-5" />
              </div>
              <h4 className="font-serif text-xl font-medium text-white">
                Sign in to save your mood journey
              </h4>
              <p className="mt-1 text-xs text-slate-200 max-w-xs leading-relaxed">
                Track your weekly emotional rhythms with compassionate visual insights.
              </p>
              <button
                onClick={() => promptAuthModal('the Mood Check-in')}
                className="mt-4 rounded-full bg-gradient-to-r from-serene-lavender to-serene-teal px-6 py-2.5 text-xs font-medium text-slate-900 shadow-md hover:opacity-90 transition"
              >
                Sign In to Save Progress
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Mood selector buttons */}
            <div className="grid grid-cols-5 gap-2 sm:gap-4 mb-8">
              {MOODS.map(m => {
                const isSelected = selectedScore === m.score;
                return (
                  <button
                    key={m.score}
                    type="button"
                    onClick={() => handleSelectMood(m)}
                    className={`flex flex-col items-center justify-center rounded-2xl border p-3 sm:p-5 transition-all duration-200 ${
                      isSelected
                        ? 'border-serene-lavender bg-serene-lavender/20 scale-105 shadow-md shadow-serene-lavender/20'
                        : 'border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 hover:bg-white/70 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <span className="text-2xl sm:text-4xl select-none">{m.icon}</span>
                    <span className="mt-2 text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-200">
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Note input */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Would you like to express what is on your mind? (Optional)
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="A few thoughts on what contributed to this feeling..."
                  className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 p-4 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-serene-lavender focus:outline-none focus:ring-2 focus:ring-serene-lavender/20 transition resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-400">
                  Protected with non-clinical privacy safeguards
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-serene-lavender to-serene-teal px-6 py-2.5 text-xs font-medium text-slate-900 shadow-sm hover:opacity-95 transition disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isSubmitting ? 'Holding your thought...' : 'Log Mood'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Gentle Kind Suggestion Pop */}
          <AnimatePresence>
            {kindSuggestion && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 rounded-2xl border border-serene-teal/30 bg-serene-teal/10 p-5 text-sm text-slate-700 dark:text-slate-200"
              >
                <div className="flex items-center gap-2 text-serene-teal font-medium text-xs mb-1">
                  <Sparkles className="h-4 w-4" />
                  <span>A quiet thought for you</span>
                </div>
                <p className="leading-relaxed font-serif text-base italic">{kindSuggestion}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <DistressSafeguardModal isOpen={showDistress} onClose={() => setShowDistress(false)} />
    </section>
  );
};
