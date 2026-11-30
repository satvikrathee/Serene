import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { MoodEntry } from '../models/MoodEntry.js';
import { checkDistressSignals } from '../services/distress.js';

export const createMoodSchema = z.object({
  score: z.number().int().min(1).max(5),
  emotion: z.string().min(1).max(50),
  note: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional().default([])
});

const KIND_SUGGESTIONS: Record<number, string[]> = {
  1: [
    "It's completely okay to not feel okay today. Please be gentle with yourself and wrap yourself in warmth.",
    "Give yourself permission to pause and take things one breath at a time.",
    "Remember that today is just one page, not the whole book. We are here with you."
  ],
  2: [
    "Acknowledge what is heavy right now without judgment. Small gentle steps can help.",
    "Maybe take a sip of cool water, step away from screens for five minutes, or look out the window.",
    "Be proud of yourself for checking in, even when things feel a little gray."
  ],
  3: [
    "Steady and centered. Notice this quiet moment of balance in your day.",
    "A neutral moment is a wonderful canvas to observe how you feel without pressure.",
    "Take three conscious deep breaths to anchor yourself into this calm space."
  ],
  4: [
    "It's lovely to feel lightness today. Let this warm feeling gently carry you through.",
    "Cherish whatever brought this smile or quiet peace to your heart today.",
    "Notice the good sensations in your body and carry them like a gentle lantern."
  ],
  5: [
    "Such vibrant joy! Celebrate this moment and let its radiant warmth spread outward.",
    "What a wonderful energy! Consider jotting down what made today so bright so you can revisit it later.",
    "Bask in this happiness—you deserve all the joy that finds you today."
  ]
};

export async function createMood(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { score, emotion, note, tags } = req.body;
    const userId = req.user?.userId;

    const distressDetected = checkDistressSignals(note, score);

    const mood = await MoodEntry.create({
      userId,
      score,
      emotion,
      note,
      tags,
      distressFlag: distressDetected
    });

    const suggestions = KIND_SUGGESTIONS[score] || KIND_SUGGESTIONS[3];
    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];

    res.status(201).json({
      mood,
      suggestion,
      distressSafeguard: distressDetected
    });
  } catch (err) {
    next(err);
  }
}

export async function getMoods(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const range = (req.query.range as string) || '7d';

    const days = range === '30d' ? 30 : 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moods = await MoodEntry.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });

    res.status(200).json({ moods });
  } catch (err) {
    next(err);
  }
}

export async function getMoodStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const moods = await MoodEntry.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });

    const totalCheckins = moods.length;
    const avgScore = totalCheckins > 0 ? (moods.reduce((acc, curr) => acc + curr.score, 0) / totalCheckins).toFixed(1) : '3.0';

    const emotionCounts: Record<string, number> = {};
    moods.forEach(m => {
      emotionCounts[m.emotion] = (emotionCounts[m.emotion] || 0) + 1;
    });

    res.status(200).json({
      totalCheckins,
      averageScore: parseFloat(avgScore),
      emotionCounts,
      recentEntries: moods.slice(-7)
    });
  } catch (err) {
    next(err);
  }
}
