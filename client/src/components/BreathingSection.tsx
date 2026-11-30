import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, Play, Pause, RotateCcw, Volume2, Sparkles, Check } from 'lucide-react';
import { useSoundscape } from '../context/SoundscapeContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

type PresetType = 'box' | 'relax' | 'calm';

interface PresetConfig {
  name: string;
  subtext: string;
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
}

const PRESETS: Record<PresetType, PresetConfig> = {
  box: {
    name: 'Box Breathing (4-4-4-4)',
    subtext: 'Used by mindfulness coaches to center focus and ground nervous arousal',
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4
  },
  relax: {
    name: '4-7-8 Deep Sleep',
    subtext: 'Dr. Weil natural tranquilizer for the nervous system and deep relaxation',
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0
  },
  calm: {
    name: 'Gentle Calm (5-5)',
    subtext: 'Equal coherent breathing to restore cardiovascular resonance and rhythm',
    inhale: 5,
    hold1: 0,
    exhale: 5,
    hold2: 0
  }
};

export const BreathingSection: React.FC = () => {
  const [preset, setPreset] = useState<PresetType>('box');
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const { playChime } = useSoundscape();
  const { user } = useAuth();

  const cfg = PRESETS[preset];

  useEffect(() => {
    let interval: any = null;

    if (isActive) {
      interval = setInterval(() => {
        setPhaseSecondsLeft(prev => {
          if (prev <= 1) {
            // Transition to next phase
            if (phase === 'Inhale') {
              if (cfg.hold1 > 0) {
                setPhase('Hold');
                playChime(528);
                return cfg.hold1;
              } else {
                setPhase('Exhale');
                playChime(396);
                return cfg.exhale;
              }
            } else if (phase === 'Hold') {
              setPhase('Exhale');
              playChime(396);
              return cfg.exhale;
            } else if (phase === 'Exhale') {
              if (cfg.hold2 > 0) {
                setPhase('Rest');
                return cfg.hold2;
              } else {
                setPhase('Inhale');
                playChime(432);
                setCyclesCompleted(c => c + 1);
                return cfg.inhale;
              }
            } else {
              // Rest finished
              setPhase('Inhale');
              playChime(432);
              setCyclesCompleted(c => c + 1);
              return cfg.inhale;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, phase, cfg, playChime]);

  const handleStart = () => {
    setIsActive(true);
    setPhase('Inhale');
    setPhaseSecondsLeft(cfg.inhale);
    playChime(432);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setPhase('Inhale');
    setPhaseSecondsLeft(cfg.inhale);
    setCyclesCompleted(0);
  };

  return (
    <section id="breathing" className="relative py-20 px-4 sm:px-8 overflow-hidden">
      <div className="mx-auto max-w-4xl text-center">
        {/* Section Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-serene-teal/30 bg-serene-teal/10 px-4 py-1.5 text-xs font-medium text-serene-teal mb-4">
          <Wind className="h-3.5 w-3.5" />
          <span>Interactive Breathing Sphere</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
          Return to your quiet rhythm
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Synchronize your breath with the expanding orb. Even two minutes of conscious breathing calms the amygdala.
        </p>

        {/* Preset Selector */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {(Object.keys(PRESETS) as PresetType[]).map(key => (
            <button
              key={key}
              onClick={() => {
                setPreset(key);
                setIsActive(false);
                setPhaseSecondsLeft(PRESETS[key].inhale);
              }}
              className={`rounded-2xl px-4 py-2 text-xs font-medium transition ${
                preset === key
                  ? 'bg-serene-lavender text-slate-900 shadow-md shadow-serene-lavender/25'
                  : 'border border-slate-200/60 dark:border-white/10 bg-white/40 dark:bg-serene-surfaceDark/40 text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-serene-surfaceDark/80'
              }`}
            >
              {PRESETS[key].name}
            </button>
          ))}
        </div>

        {/* Breathing Animation Canvas */}
        <div className="relative mt-12 mb-8 flex items-center justify-center h-80 sm:h-96">
          {/* Outer glow rings */}
          <motion.div
            animate={{
              scale: isActive ? (phase === 'Inhale' ? 1.4 : phase === 'Exhale' ? 0.9 : 1.2) : 1,
              opacity: isActive ? (phase === 'Inhale' ? 0.7 : 0.3) : 0.2
            }}
            transition={{ duration: phaseSecondsLeft, ease: 'easeInOut' }}
            className="absolute h-72 w-72 sm:h-80 sm:w-80 rounded-full bg-gradient-to-tr from-serene-lavender via-serene-teal to-serene-peach blur-3xl"
          />

          {/* Central Breathing Orb */}
          <motion.div
            animate={{
              scale: isActive ? (phase === 'Inhale' ? 1.35 : phase === 'Exhale' ? 0.85 : 1.15) : 1,
            }}
            transition={{ duration: phaseSecondsLeft, ease: 'easeInOut' }}
            className="relative flex h-52 w-52 sm:h-64 sm:w-64 items-center justify-center rounded-full border border-white/40 dark:border-white/20 bg-gradient-to-br from-serene-lavender/40 via-serene-teal/30 to-serene-sky/30 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex flex-col items-center text-center p-6 select-none">
              <span className="font-serif text-2xl sm:text-3xl font-medium text-slate-800 dark:text-slate-100">
                {isActive ? phase : 'Ready'}
              </span>
              <span className="mt-2 text-3xl sm:text-4xl font-light text-slate-700 dark:text-slate-200 font-mono">
                {isActive ? `${phaseSecondsLeft}s` : `${cfg.inhale}s`}
              </span>
              <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {isActive
                  ? phase === 'Inhale'
                    ? 'Breathe in peace'
                    : phase === 'Hold'
                    ? 'Gently pause'
                    : phase === 'Exhale'
                    ? 'Let everything go'
                    : 'Rest in stillness'
                  : 'Tap start to begin'}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isActive ? (
            <button
              onClick={handleStart}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-serene-lavender to-serene-teal px-6 py-3 text-sm font-medium text-slate-900 shadow-lg shadow-serene-lavender/25 hover:opacity-95 transition"
            >
              <Play className="h-4 w-4 fill-slate-900" />
              <span>Start Session</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="flex items-center gap-2 rounded-2xl bg-slate-800 dark:bg-slate-700 px-6 py-3 text-sm font-medium text-white shadow-md transition hover:bg-slate-900"
            >
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </button>
          )}

          <button
            onClick={handleReset}
            className="flex items-center gap-2 rounded-2xl border border-slate-200/60 dark:border-white/10 bg-white/50 dark:bg-serene-surfaceDark/50 px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-white/80 transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>

        {/* Cycles tracker */}
        {cyclesCompleted > 0 && (
          <p className="mt-4 text-xs text-serene-teal font-medium">
            ✨ {cyclesCompleted} mindful {cyclesCompleted === 1 ? 'cycle' : 'cycles'} completed. Feel that quiet expansion.
          </p>
        )}
      </div>
    </section>
  );
};
