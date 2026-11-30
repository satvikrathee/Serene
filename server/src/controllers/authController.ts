import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { MoodEntry } from '../models/MoodEntry.js';
import { Habit, HabitLog } from '../models/Habit.js';
import { JournalEntry } from '../models/JournalEntry.js';
import { Preference } from '../models/Preference.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  storeRefreshToken,
  setTokenCookies,
  clearTokenCookies
} from '../services/token.js';
import { config } from '../config/env.js';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { decryptText } from '../services/crypto.js';

export const signupSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  name: z.string().min(2, 'Name must be at least 2 characters long')
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export async function signup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const user = await User.create({
      email,
      passwordHash,
      name
    });

    // Create default preference
    await Preference.create({
      userId: user._id,
      theme: 'dark'
    });

    const tokenPayload = { userId: user._id.toString(), email: user.email };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    await storeRefreshToken(user._id, refreshToken);
    setTokenCookies(res, accessToken, refreshToken);

    res.status(201).json({
      message: 'Welcome to Serene. Your safe space is ready.',
      user: {
        id: user._id,
        email: user.email,
        name: user.name
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const tokenPayload = { userId: user._id.toString(), email: user.email };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    await storeRefreshToken(user._id, refreshToken);
    setTokenCookies(res, accessToken, refreshToken);

    res.status(200).json({
      message: 'Welcome back.',
      user: {
        id: user._id,
        email: user.email,
        name: user.name
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!refreshToken) {
      res.status(401).json({ error: 'No refresh token provided.' });
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    } catch (e) {
      clearTokenCookies(res);
      res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
      return;
    }

    const hashed = hashToken(refreshToken);
    const tokenRecord = await RefreshToken.findOne({ tokenHash: hashed, userId: decoded.userId });

    if (!tokenRecord || (tokenRecord.revokedAt && tokenRecord.revokedAt < new Date())) {
      // Possible reuse attack: revoke all tokens for this user
      await RefreshToken.updateMany({ userId: decoded.userId }, { revokedAt: new Date() });
      clearTokenCookies(res);
      res.status(403).json({ error: 'Invalid token reuse detected. Please log in again.' });
      return;
    }

    // Refresh Token Rotation: Revoke previous token and create new pair
    tokenRecord.revokedAt = new Date();
    await tokenRecord.save();

    const user = await User.findById(decoded.userId);
    if (!user) {
      clearTokenCookies(res);
      res.status(401).json({ error: 'User no longer exists.' });
      return;
    }

    const tokenPayload = { userId: user._id.toString(), email: user.email };
    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    await storeRefreshToken(user._id, newRefreshToken);
    setTokenCookies(res, newAccessToken, newRefreshToken);

    res.status(200).json({
      message: 'Session refreshed.',
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (refreshToken) {
      const hashed = hashToken(refreshToken);
      await RefreshToken.deleteOne({ tokenHash: hashed });
    }
    clearTokenCookies(res);
    res.status(200).json({ message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId).select('-passwordHash');
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function exportMyData(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const user = await User.findById(userId).select('-passwordHash');
    const moods = await MoodEntry.find({ userId }).sort({ createdAt: -1 });
    const habits = await Habit.find({ userId });
    const habitLogs = await HabitLog.find({ userId });
    const preferences = await Preference.findOne({ userId });
    const journals = await JournalEntry.find({ userId }).sort({ createdAt: -1 });

    const decryptedJournals = journals.map(j => ({
      id: j._id,
      promptText: j.promptText,
      content: decryptText(j.encryptedContent, j.iv, j.authTag),
      moodTag: j.moodTag,
      createdAt: j.createdAt
    }));

    res.status(200).json({
      exportDate: new Date().toISOString(),
      user,
      preferences,
      moods,
      habits,
      habitLogs,
      journalEntries: decryptedJournals
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    await Promise.all([
      User.findByIdAndDelete(userId),
      RefreshToken.deleteMany({ userId }),
      MoodEntry.deleteMany({ userId }),
      Habit.deleteMany({ userId }),
      HabitLog.deleteMany({ userId }),
      JournalEntry.deleteMany({ userId }),
      Preference.deleteMany({ userId })
    ]);

    clearTokenCookies(res);
    res.status(200).json({ message: 'Your account and all associated data have been permanently removed.' });
  } catch (err) {
    next(err);
  }
}
