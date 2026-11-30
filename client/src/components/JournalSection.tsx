import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Sparkles, Send, ShieldCheck, Lock, Trash2, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';
import { DistressSafeguardModal } from './DistressSafeguardModal';

interface JournalEntryItem {
  id: string;
  promptText?: string;
  content: string;
  moodTag: string;
  createdAt: string;
}

export const JournalSection: React.FC = () => {
  const { user, promptAuthModal } = useAuth();
  const [currentPrompt, setCurrentPrompt] = useState(
    'What is one small thing that brought you unexpected comfort today?'
  );
  const [content, setContent] = useState('');
  const [entries, setEntries] = useState<JournalEntryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDistress, setShowDistress] = useState(false);

  const fetchPromptsAndJournals = async () => {
    try {
      const promptRes = await api.get('/content/prompts');
      if (promptRes.data?.prompts?.length > 0) {
        const rand = promptRes.data.prompts[Math.floor(Math.random() * promptRes.data.prompts.length)];
        setCurrentPrompt(rand.question);
      }
    } catch {
      // Use fallback
    }

    if (user) {
      try {
        const journalRes = await api.get('/journal');
        if (journalRes.data?.journals) {
          setEntries(journalRes.data.journals);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchPromptsAndJournals();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      promptAuthModal('the Gratitude Journal');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/journal', {
        promptText: currentPrompt,
        content,
        moodTag: 'Reflective'
      });

      if (res.data.distressSafeguard) {
        setShowDistress(true);
      }

      setEntries(prev => [res.data.journal, ...prev]);
      setContent('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/journal/${id}`);
      setEntries(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="journal" className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-serene-peach/30 bg-serene-peach/10 px-4 py-1.5 text-xs font-medium text-serene-peach mb-3">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Encrypted Gratitude Journal</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
            A safe space to untangle your thoughts
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Your words are encrypted at rest with AES-256-GCM. Only you hold the key to your inner world.
          </p>
        </div>

        {/* Journal Glass Container */}
        <div className="relative rounded-3xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark p-6 sm:p-10 shadow-xl backdrop-blur-xl">
          {!user && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-slate-900/40 backdrop-blur-sm p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 dark:bg-white/10 text-white mb-3 shadow-lg">
                <Lock className="h-5 w-5" />
              </div>
              <h4 className="font-serif text-xl font-medium text-white">
                Sign in to keep your private journal
              </h4>
              <p className="mt-1 text-xs text-slate-200 max-w-xs leading-relaxed">
                Enjoy daily guided prompts and encrypted personal reflections anytime.
              </p>
              <button
                onClick={() => promptAuthModal('the Gratitude Journal')}
                className="mt-4 rounded-full bg-gradient-to-r from-serene-lavender to-serene-teal px-6 py-2.5 text-xs font-medium text-slate-900 shadow-md hover:opacity-90 transition"
              >
                Sign In to Write
              </button>
            </div>
          )}

          {/* Today's Prompt Banner */}
          <div className="rounded-2xl border border-serene-peach/30 bg-serene-peach/10 p-5 mb-6">
            <div className="flex items-center gap-2 text-serene-peach text-xs font-medium mb-1">
              <Sparkles className="h-4 w-4" />
              <span>Today's Reflection Prompt</span>
            </div>
            <p className="font-serif text-lg text-slate-800 dark:text-slate-100 italic">
              "{currentPrompt}"
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <textarea
              rows={5}
              required
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write freely without judgment or filter..."
              className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 p-4 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-serene-lavender focus:outline-none focus:ring-2 focus:ring-serene-lavender/20 transition resize-none"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>AES-256-GCM End-to-End Database Encryption</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-serene-lavender to-serene-teal px-6 py-2.5 text-xs font-medium text-slate-900 shadow-sm hover:opacity-95 transition disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{loading ? 'Encrypting & Saving...' : 'Save to Sanctuary'}</span>
              </button>
            </div>
          </form>

          {/* Past Entries Timeline */}
          {entries.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-200/50 dark:border-slate-800">
              <h4 className="font-serif text-xl font-medium text-slate-800 dark:text-slate-100 mb-6">
                Your Past Reflections
              </h4>
              <div className="space-y-4">
                {entries.map(entry => (
                  <div
                    key={entry.id}
                    className="relative group rounded-2xl border border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-slate-900/30 p-5 transition hover:bg-white/70"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(entry.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition p-1"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {entry.promptText && (
                      <p className="text-xs font-medium text-serene-lavender mb-2">
                        "{entry.promptText}"
                      </p>
                    )}
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {entry.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <DistressSafeguardModal isOpen={showDistress} onClose={() => setShowDistress(false)} />
    </section>
  );
};
