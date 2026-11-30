import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/auth.js';
import { Preference } from '../models/Preference.js';
import {
  Affirmation,
  Prompt,
  Resource,
  NewsletterSubscriber,
  ContactMessage
} from '../models/Content.js';

export async function getPreferences(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    let pref = await Preference.findOne({ userId });
    if (!pref) {
      pref = await Preference.create({ userId, theme: 'dark' });
    }
    res.status(200).json({ preferences: pref });
  } catch (err) {
    next(err);
  }
}

export async function updatePreferences(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const pref = await Preference.findOneAndUpdate(
      { userId },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.status(200).json({ preferences: pref });
  } catch (err) {
    next(err);
  }
}

export async function getAffirmations(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const affirmations = await Affirmation.find().limit(50);
    res.status(200).json({ affirmations });
  } catch (err) {
    next(err);
  }
}

export async function getPrompts(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const prompts = await Prompt.find().limit(50);
    res.status(200).json({ prompts });
  } catch (err) {
    next(err);
  }
}

// Fallback resources for India (Tele-MANAS, etc.)
export const FALLBACK_RESOURCES = [
  {
    country: 'India',
    name: 'Tele-MANAS (Govt of India)',
    phone: '14416',
    description: 'National Tele Mental Health Programme of India. 24x7 toll-free mental health support across all states and union territories in multiple regional languages.',
    website: 'https://telemanas.mohfw.gov.in',
    isEmergency: false,
    is24x7: true
  },
  {
    country: 'India',
    name: 'National Emergency Helpline',
    phone: '112',
    description: 'Single emergency helpline number for all emergency services including medical distress, fire, and police in India.',
    website: 'https://112.gov.in',
    isEmergency: true,
    is24x7: true
  },
  {
    country: 'India',
    name: 'KIRAN Helpline',
    phone: '1800-599-0019',
    description: '24/7 Mental health rehabilitation helpline by the Ministry of Social Justice and Empowerment offering early screening, first-aid, psychological support, and distress management.',
    website: 'https://disabilityaffairs.gov.in',
    isEmergency: false,
    is24x7: true
  },
  {
    country: 'United States',
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    description: 'Free and confidential support for people in distress, prevention and crisis resources for you or your loved ones.',
    website: 'https://988lifeline.org',
    isEmergency: true,
    is24x7: true
  },
  {
    country: 'United Kingdom',
    name: 'Samaritans UK',
    phone: '116 123',
    description: 'Whatever you are going through, a Samaritan will face it with you. 24 hours a day, 365 days a year.',
    website: 'https://www.samaritans.org',
    isEmergency: false,
    is24x7: true
  },
  {
    country: 'International',
    name: 'Befrienders Worldwide',
    phone: 'Check website for local numbers',
    description: 'Global network of 349 emotional support centres in 32 countries helping people overcome emotional distress.',
    website: 'https://www.befrienders.org',
    isEmergency: false,
    is24x7: true
  }
];

export async function getResources(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const country = (req.query.country as string) || 'India';
    let resources = await Resource.find({ country });

    if (resources.length === 0) {
      resources = await Resource.find();
    }

    if (resources.length === 0) {
      // Return hardcoded fallback
      res.status(200).json({ resources: FALLBACK_RESOURCES });
      return;
    }

    res.status(200).json({ resources });
  } catch (err) {
    // If DB fails, gracefully send fallback
    res.status(200).json({ resources: FALLBACK_RESOURCES });
  }
}

export const subscribeSchema = z.object({
  email: z.string().email('Please enter a valid email address')
});

export async function subscribeNewsletter(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body;
    const existing = await NewsletterSubscriber.findOne({ email });

    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        await existing.save();
      }
      res.status(200).json({ message: 'You are subscribed to weekly mindfulness reflections.' });
      return;
    }

    const token = crypto.randomBytes(24).toString('hex');
    await NewsletterSubscriber.create({
      email,
      token,
      isActive: true
    });

    res.status(201).json({ message: 'Thank you for subscribing. Calm thoughts will arrive in your inbox.' });
  } catch (err) {
    next(err);
  }
}

export async function unsubscribeNewsletter(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = req.params;
    await NewsletterSubscriber.findOneAndUpdate({ token }, { isActive: false });
    res.status(200).json({ message: 'You have been gently unsubscribed. You are always welcome back.' });
  } catch (err) {
    next(err);
  }
}

export const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  message: z.string().min(10).max(2000)
});

export async function submitContact(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, message } = req.body;
    await ContactMessage.create({ name, email, message });
    res.status(201).json({ message: 'Thank you for reaching out. We read every message with care.' });
  } catch (err) {
    next(err);
  }
}
