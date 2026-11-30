import React from 'react';
import { Volume2, Play, Pause, CloudRain, Waves, Trees, Wind, Sliders } from 'lucide-react';
import { useSoundscape } from '../context/SoundscapeContext';

export const SoundscapeSection: React.FC = () => {
  const { mix, isPlaying, setMixChannel, togglePlay } = useSoundscape();

  const channels: { id: keyof typeof mix; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'rain', label: 'Gentle Rain', icon: <CloudRain className="h-5 w-5" />, desc: 'Soft pink noise filtering over a quiet rooftop' },
    { id: 'ocean', label: 'Rhythmic Surf', icon: <Waves className="h-5 w-5" />, desc: 'Deep periodic ocean swells calming the heartbeat' },
    { id: 'forest', label: '528Hz Solfeggio', icon: <Trees className="h-5 w-5" />, desc: 'Harmonic sine tone tuned to universal peaceful healing' },
    { id: 'wind', label: 'Mountain Breeze', icon: <Wind className="h-5 w-5" />, desc: 'Organic breathy resonance through autumn trees' }
  ];

  return (
    <section id="soundscape" className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-serene-sky/30 bg-serene-sky/10 px-4 py-1.5 text-xs font-medium text-serene-sky mb-3">
            <Volume2 className="h-3.5 w-3.5" />
            <span>Pure Ambient Synthesis</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
            Calming Soundscape Mixer
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Custom real-time acoustic synthesis crafted to mask tinnitus, soothe restlessness, and deepen focus.
          </p>
        </div>

        {/* Mixer Board */}
        <div className="rounded-3xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark p-6 sm:p-10 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between pb-6 border-b border-slate-200/50 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${isPlaying ? 'bg-emerald-400 animate-ping' : 'bg-slate-300'}`} />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {isPlaying ? 'Synthesizing Live Atmosphere' : 'Atmosphere Paused'}
              </span>
            </div>

            <button
              onClick={togglePlay}
              className={`flex items-center gap-2 rounded-2xl px-6 py-2.5 text-xs font-medium transition shadow-md ${
                isPlaying
                  ? 'bg-slate-800 dark:bg-slate-700 text-white'
                  : 'bg-gradient-to-r from-serene-lavender to-serene-teal text-slate-900'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-slate-900" />}
              <span>{isPlaying ? 'Pause Sound' : 'Play Soundscape'}</span>
            </button>
          </div>

          {/* Slider Channels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
            {channels.map(ch => (
              <div
                key={ch.id}
                className="rounded-2xl border border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 p-5 transition hover:bg-white/60"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3 text-slate-800 dark:text-slate-100">
                    <span className="p-2 rounded-xl bg-serene-lavender/10 text-serene-lavender">
                      {ch.icon}
                    </span>
                    <div>
                      <h4 className="text-sm font-medium">{ch.label}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{ch.desc}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                    {Math.round(mix[ch.id] * 100)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={mix[ch.id]}
                  onChange={e => setMixChannel(ch.id, parseFloat(e.target.value))}
                  className="mt-3 w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-serene-lavender"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
