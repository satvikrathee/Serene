import mongoose, { Schema, Document } from 'mongoose';

export interface IPreference extends Document {
  userId: mongoose.Types.ObjectId;
  theme: 'light' | 'dark';
  soundscapeMix: {
    rain: number;
    ocean: number;
    forest: number;
    wind: number;
  };
  breathingPreset: 'box' | 'relax' | 'calm';
  updatedAt: Date;
}

const PreferenceSchema = new Schema<IPreference>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'dark'
    },
    soundscapeMix: {
      rain: { type: Number, default: 0.5, min: 0, max: 1 },
      ocean: { type: Number, default: 0.3, min: 0, max: 1 },
      forest: { type: Number, default: 0.2, min: 0, max: 1 },
      wind: { type: Number, default: 0, min: 0, max: 1 }
    },
    breathingPreset: {
      type: String,
      enum: ['box', 'relax', 'calm'],
      default: 'box'
    }
  },
  { timestamps: true }
);

export const Preference = mongoose.model<IPreference>('Preference', PreferenceSchema);
