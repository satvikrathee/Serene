import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { Habit, HabitLog } from '../models/Habit.js';

export const createHabitSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().max(300).optional(),
  icon: z.string().optional().default('sparkles'),
  frequency: z.enum(['daily', 'weekdays', 'weekends']).optional().default('daily'),
  category: z.string().optional().default('Mindfulness')
});

export const updateHabitSchema = createHabitSchema.partial();

export const completeHabitSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
});

export async function getHabits(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const dateStr = (req.query.date as string) || new Date().toISOString().split('T')[0];

    const habits = await Habit.find({ userId, isActive: true }).sort({ createdAt: -1 });
    const logs = await HabitLog.find({
      userId,
      date: dateStr
    });

    const completedHabitIds = new Set(logs.filter(l => l.completed).map(l => l.habitId.toString()));

    const result = habits.map(h => ({
      id: h._id,
      title: h.title,
      description: h.description,
      icon: h.icon,
      frequency: h.frequency,
      category: h.category,
      completedToday: completedHabitIds.has(h._id.toString())
    }));

    res.status(200).json({ habits: result, date: dateStr });
  } catch (err) {
    next(err);
  }
}

export async function createHabit(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { title, description, icon, frequency, category } = req.body;

    const habit = await Habit.create({
      userId,
      title,
      description,
      icon,
      frequency,
      category
    });

    res.status(201).json({ habit });
  } catch (err) {
    next(err);
  }
}

export async function updateHabit(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const habit = await Habit.findOneAndUpdate(
      { _id: id, userId },
      { $set: req.body },
      { new: true }
    );

    if (!habit) {
      res.status(404).json({ error: 'Habit not found.' });
      return;
    }

    res.status(200).json({ habit });
  } catch (err) {
    next(err);
  }
}

export async function deleteHabit(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    await Habit.findOneAndUpdate({ _id: id, userId }, { isActive: false });
    res.status(200).json({ message: 'Habit archived.' });
  } catch (err) {
    next(err);
  }
}

export async function toggleHabitComplete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { date } = req.body;

    const habit = await Habit.findOne({ _id: id, userId, isActive: true });
    if (!habit) {
      res.status(404).json({ error: 'Habit not found.' });
      return;
    }

    const existingLog = await HabitLog.findOne({ habitId: id, date });
    let completed = true;

    if (existingLog) {
      completed = !existingLog.completed;
      existingLog.completed = completed;
      await existingLog.save();
    } else {
      await HabitLog.create({
        habitId: id,
        userId,
        date,
        completed: true
      });
    }

    res.status(200).json({ habitId: id, date, completed });
  } catch (err) {
    next(err);
  }
}

export async function getHabitStreaks(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const logs = await HabitLog.find({ userId, completed: true }).sort({ date: -1 });

    // Calculate unique active days streak
    const uniqueDates = Array.from(new Set(logs.map(l => l.date))).sort().reverse();
    let currentStreak = 0;
    
    if (uniqueDates.length > 0) {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let checkDate = uniqueDates.includes(todayStr) ? todayStr : (uniqueDates.includes(yesterdayStr) ? yesterdayStr : null);

      if (checkDate) {
        let expected = new Date(checkDate);
        for (const d of uniqueDates) {
          const expectedStr = expected.toISOString().split('T')[0];
          if (d === expectedStr) {
            currentStreak++;
            expected.setDate(expected.getDate() - 1);
          } else if (new Date(d) < expected) {
            break;
          }
        }
      }
    }

    res.status(200).json({
      currentStreak,
      totalCompletions: logs.length,
      activeDays: uniqueDates.length
    });
  } catch (err) {
    next(err);
  }
}
