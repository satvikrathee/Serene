import React, { useState } from 'react';
import { Sparkles, Heart, Shield, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../api/apiClient';
import { APP_CONFIG } from '../config/appConfig';

export const Footer: React.FC<{ onOpenHelp: () => void }> = ({ onOpenHelp }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/newsletter/subscribe', { email });
      setSubscribed(true);
      setEmail('');
    } catch {
      // Graceful
      setSubscribed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="relative border-t border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-[#0b0e1b]/80 backdrop-blur-xl pt-16 pb-12 px-4 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-serene-lavender to-serene-teal text-slate-900 shadow-sm">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-serif text-2xl font-medium tracking-tight text-slate-800 dark:text-slate-100">
                {APP_CONFIG.name}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed mb-4">
              {APP_CONFIG.description}
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <Shield className="h-4 w-4 text-serene-teal" />
              <span>Zero third-party advertising or commercial tracking.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Sanctuary
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <li><a href="#breathing" className="hover:text-serene-lavender transition">Breathing Exercises</a></li>
              <li><a href="#mood" className="hover:text-serene-lavender transition">Mood Check-in</a></li>
              <li><a href="#habits" className="hover:text-serene-lavender transition">Daily Habits</a></li>
              <li><a href="#journal" className="hover:text-serene-lavender transition">Encrypted Journal</a></li>
              <li><a href="#soundscape" className="hover:text-serene-lavender transition">Soundscape Mixer</a></li>
              <li><button onClick={onOpenHelp} className="text-rose-500 hover:underline">Tele-MANAS Support</button></li>
            </ul>
          </div>

          {/* Newsletter Form */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Weekly Gentle Thoughts
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
              A calm Sunday morning letter with one mindfulness reflection and a gentle prompt.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-serene-teal font-medium">
                <CheckCircle2 className="h-4 w-4" />
                <span>You are subscribed. Peace in your inbox.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 py-2 pl-9 pr-3 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-serene-lavender"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-serene-lavender px-3 py-2 text-xs font-medium text-slate-900 hover:opacity-90 transition disabled:opacity-50"
                >
                  <span>{loading ? 'Subscribing...' : 'Join Quiet Letter'}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="border-t border-slate-200/50 dark:border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <p className="max-w-2xl text-center sm:text-left">
            {APP_CONFIG.disclaimer}
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              Crafted with <Heart className="h-3 w-3 text-rose-400 fill-rose-400" /> for your peaceful mind
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
