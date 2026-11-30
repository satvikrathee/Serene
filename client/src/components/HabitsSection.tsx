import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, Flame, Plus, Sparkles, Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import confetti from 'canvas-confetti';

interface HabitItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  icon: string;
  completedToday: boolean;
}

export const HabitsSection: React.FC = () => {
  const { user, promptAuthModal } = useAuth();
  const [habits, setHabits] = useState<HabitItem[]>([
    {
      id: 'h1',
      title: 'Mindful Morning Water',
      description: 'Drink a glass of water slowly before picking up your phone',
      category: 'Self-Care',
      icon: 'droplets',
      completedToday: false
    },
    {
      id: 'h2',
      title: 'Five Deep Breaths',
      description: 'Pause in the afternoon to breathe with your eyes closed',
      category: 'Mindfulness',
      icon: 'wind',
      completedToday: false
    },
    {
      id: 'h3',
      title: 'Digital Sunset',
      description: 'Step away from bright screens 30 minutes before bed',
      category: 'Rest',
      icon: 'moon',
      completedToday: false
    }
  ]);

  const [streakCount, setStreakCount] = useState(3);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const fetchHabits = async () => {
    if (!user) return;
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const res = await api.get(`/habits?date=${todayStr}`);
      if (res.data.habits?.length > 0) {
        setHabits(res.data.habits);
      }
      const streakRes = await api.get('/habits/streaks');
      if (streakRes.data) {
        setStreakCount(streakRes.data.currentStreak || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, [user]);

  const toggleComplete = async (habitId: string) => {
    if (!user) {
      promptAuthModal('the Daily Habit Tracker');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // Optimistic UI update
    setHabits(prev =>
      prev.map(h => {
        if (h.id === habitId) {
          const willComplete = !h.completedToday;
          if (willComplete) {
            confetti({
              particleCount: 40,
              spread: 60,
              origin: { y: 0.8 },
              colors: ['#B8A9FF', '#7FD6C7', '#FFC9A8']
            });
          }
          return { ...h, completedToday: willComplete };
        }
        return h;
      })
    );

    try {
      await api.post(`/habits/${habitId}/complete`, { date: todayStr });
      const streakRes = await api.get('/habits/streaks');
      if (streakRes.data) {
        setStreakCount(streakRes.data.currentStreak);
      }
    } catch (err) {
      fetchHabits(); // Revert on error
    }
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const res = await api.post('/habits', {
        title: newTitle,
        description: newDesc,
        frequency: 'daily',
        category: 'Mindfulness'
      });
      setHabits(prev => [{ ...res.data.habit, id: res.data.habit._id, completedToday: false }, ...prev]);
      setShowAddModal(false);
      setNewTitle('');
      setNewDesc('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="habits" className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-serene-teal/30 bg-serene-teal/10 px-4 py-1.5 text-xs font-medium text-serene-teal mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Small Daily Steps</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
              Gentle Daily Habits
            </h2>
          </div>

          {/* Streak Badge */}
          <div className="flex items-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-2.5 text-amber-600 dark:text-amber-400 shadow-sm">
            <Flame className="h-5 w-5 fill-amber-500 text-amber-500 animate-pulse" />
            <div className="text-left">
              <div className="text-xs font-bold">{streakCount} Day Peaceful Streak</div>
              <div className="text-[10px] text-amber-600/70 dark:text-amber-400/70">Consistency over perfection</div>
            </div>
          </div>
        </div>

        {/* Habit Cards List */}
        <div className="relative rounded-3xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark p-6 sm:p-8 shadow-xl backdrop-blur-xl">
          {!user && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-slate-900/40 backdrop-blur-sm p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 dark:bg-white/10 text-white mb-3 shadow-lg">
                <Lock className="h-5 w-5" />
              </div>
              <h4 className="font-serif text-xl font-medium text-white">
                Sign in to track your gentle daily habits
              </h4>
              <p className="mt-1 text-xs text-slate-200 max-w-xs leading-relaxed">
                Celebrate your steady mindfulness streaks and personalize small rituals.
              </p>
              <button
                onClick={() => promptAuthModal('the Daily Habit Tracker')}
                className="mt-4 rounded-full bg-gradient-to-r from-serene-lavender to-serene-teal px-6 py-2.5 text-xs font-medium text-slate-900 shadow-md hover:opacity-90 transition"
              >
                Sign In to Save Streaks
              </button>
            </div>
          )}

          <div className="space-y-3.5">
            {habits.map(habit => (
              <motion.div
                key={habit.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => toggleComplete(habit.id)}
                className={`flex items-center justify-between cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                  habit.completedToday
                    ? 'border-serene-teal/40 bg-serene-teal/10 dark:bg-serene-teal/5'
                    : 'border-slate-200/60 dark:border-white/5 bg-white/50 dark:bg-slate-900/40 hover:bg-white/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    aria-label={habit.completedToday ? 'Mark incomplete' : 'Mark complete'}
                    className={`h-6 w-6 rounded-full transition-transform active:scale-90 ${
                      habit.completedToday ? 'text-serene-teal' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  >
                    {habit.completedToday ? (
                      <CheckCircle2 className="h-6 w-6 fill-serene-teal/20" />
                    ) : (
                      <Circle className="h-6 w-6" />
                    )}
                  </button>
                  <div>
                    <h4
                      className={`text-sm font-medium transition ${
                        habit.completedToday
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {habit.title}
                    </h4>
                    {habit.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {habit.description}
                      </p>
                    )}
                  </div>
                </div>

                <span className="text-[11px] rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 font-medium text-slate-600 dark:text-slate-300">
                  {habit.category}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={() => {
                if (!user) {
                  promptAuthModal('creating habits');
                } else {
                  setShowAddModal(true);
                }
              }}
              className="flex items-center gap-1.5 rounded-xl border border-serene-lavender/40 bg-serene-lavender/10 px-4 py-2 text-xs font-medium text-serene-lavender hover:bg-serene-lavender/20 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Habit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Habit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm rounded-3xl border border-white/20 bg-white/95 dark:bg-[#15192c]/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-xl text-slate-800 dark:text-slate-100">New Gentle Habit</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddHabit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="e.g. 10-minute quiet evening walk"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900 p-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Gentle Note</label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Why this matters to you"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900 p-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-serene-lavender to-serene-teal py-2.5 text-xs font-medium text-slate-900 shadow-sm"
                >
                  Save Habit
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
