import mongoose, { Schema, Document } from 'mongoose';

export interface IAffirmation extends Document {
  text: string;
  category: string;
}

export const Affirmation = mongoose.model<IAffirmation>(
  'Affirmation',
  new Schema({
    text: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' }
  }, { timestamps: true })
);

export interface IPrompt extends Document {
  question: string;
  category: string;
}

export const Prompt = mongoose.model<IPrompt>(
  'Prompt',
  new Schema({
    question: { type: String, required: true, trim: true },
    category: { type: String, default: 'Self-Reflection' }
  }, { timestamps: true })
);

export interface IResource extends Document {
  country: string;
  name: string;
  phone: string;
  description: string;
  website?: string;
  isEmergency: boolean;
  is24x7: boolean;
}

export const Resource = mongoose.model<IResource>(
  'Resource',
  new Schema({
    country: { type: String, required: true, default: 'India' },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    description: { type: String, required: true },
    website: { type: String },
    isEmergency: { type: Boolean, default: false },
    is24x7: { type: Boolean, default: true }
  }, { timestamps: true })
);

export interface INewsletterSubscriber extends Document {
  email: string;
  token: string;
  isActive: boolean;
}

export const NewsletterSubscriber = mongoose.model<INewsletterSubscriber>(
  'NewsletterSubscriber',
  new Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    token: { type: String, required: true },
    isActive: { type: Boolean, default: true }
  }, { timestamps: true })
);

export interface IContactMessage extends Document {
  name: string;
  email: string;
  message: string;
}

export const ContactMessage = mongoose.model<IContactMessage>(
  'ContactMessage',
  new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true }
  }, { timestamps: true })
);
