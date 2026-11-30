import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { JournalEntry } from '../models/JournalEntry.js';
import { encryptText, decryptText } from '../services/crypto.js';
import { checkDistressSignals } from '../services/distress.js';

export const createJournalSchema = z.object({
  promptText: z.string().optional(),
  content: z.string().min(1, 'Journal content cannot be empty').max(10000),
  moodTag: z.string().optional().default('Reflective')
});

export const updateJournalSchema = z.object({
  content: z.string().min(1).max(10000),
  moodTag: z.string().optional()
});

export async function getJournals(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const entries = await JournalEntry.find({ userId }).sort({ createdAt: -1 });

    const decrypted = entries.map(entry => ({
      id: entry._id,
      promptText: entry.promptText,
      content: decryptText(entry.encryptedContent, entry.iv, entry.authTag),
      moodTag: entry.moodTag,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt
    }));

    res.status(200).json({ journals: decrypted });
  } catch (err) {
    next(err);
  }
}

export async function createJournal(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { promptText, content, moodTag } = req.body;

    const distressDetected = checkDistressSignals(content);
    const { encryptedContent, iv, authTag } = encryptText(content);

    const entry = await JournalEntry.create({
      userId,
      promptText,
      encryptedContent,
      iv,
      authTag,
      moodTag,
      distressFlag: distressDetected
    });

    res.status(201).json({
      journal: {
        id: entry._id,
        promptText: entry.promptText,
        content,
        moodTag: entry.moodTag,
        createdAt: entry.createdAt
      },
      distressSafeguard: distressDetected
    });
  } catch (err) {
    next(err);
  }
}

export async function updateJournal(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { content, moodTag } = req.body;

    const { encryptedContent, iv, authTag } = encryptText(content);
    const distressDetected = checkDistressSignals(content);

    const entry = await JournalEntry.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          encryptedContent,
          iv,
          authTag,
          ...(moodTag ? { moodTag } : {}),
          distressFlag: distressDetected
        }
      },
      { new: true }
    );

    if (!entry) {
      res.status(404).json({ error: 'Journal entry not found.' });
      return;
    }

    res.status(200).json({
      journal: {
        id: entry._id,
        promptText: entry.promptText,
        content,
        moodTag: entry.moodTag,
        updatedAt: entry.updatedAt
      },
      distressSafeguard: distressDetected
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteJournal(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const deleted = await JournalEntry.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      res.status(404).json({ error: 'Journal entry not found.' });
      return;
    }

    res.status(200).json({ message: 'Journal entry deleted.' });
  } catch (err) {
    next(err);
  }
}
