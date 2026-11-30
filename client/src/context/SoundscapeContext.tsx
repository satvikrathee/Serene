import React, { createContext, useContext, useState } from 'react';
import { soundscapeEngine } from '../services/soundscapeEngine';

interface SoundMix {
  rain: number;
  ocean: number;
  forest: number;
  wind: number;
}

interface SoundscapeContextType {
  mix: SoundMix;
  isPlaying: boolean;
  setMixChannel: (channel: keyof SoundMix, val: number) => void;
  togglePlay: () => void;
  playChime: (freq?: number) => void;
}

const SoundscapeContext = createContext<SoundscapeContextType | undefined>(undefined);

export const SoundscapeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mix, setMix] = useState<SoundMix>({
    rain: 0.4,
    ocean: 0.2,
    forest: 0.1,
    wind: 0.0
  });

  const [isPlaying, setIsPlaying] = useState(false);

  const setMixChannel = (channel: keyof SoundMix, val: number) => {
    setMix(prev => {
      const next = { ...prev, [channel]: val };
      if (isPlaying) {
        soundscapeEngine.setVolume(channel, val);
      }
      return next;
    });
  };

  const togglePlay = () => {
    if (isPlaying) {
      soundscapeEngine.pauseAll();
      setIsPlaying(false);
    } else {
      (Object.keys(mix) as (keyof SoundMix)[]).forEach(ch => {
        soundscapeEngine.setVolume(ch, mix[ch]);
      });
      setIsPlaying(true);
    }
  };

  const playChime = (freq?: number) => {
    soundscapeEngine.playChime(freq);
  };

  return (
    <SoundscapeContext.Provider value={{ mix, isPlaying, setMixChannel, togglePlay, playChime }}>
      {children}
    </SoundscapeContext.Provider>
  );
};

export const useSoundscape = () => {
  const ctx = useContext(SoundscapeContext);
  if (!ctx) throw new Error('useSoundscape must be used within SoundscapeProvider');
  return ctx;
};
