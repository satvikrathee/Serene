import mongoose, { Schema, Document } from 'mongoose';

export interface IMoodEntry extends Document {
  userId: mongoose.Types.ObjectId;
  score: number; // 1 (Very Low), 2 (Low), 3 (Neutral), 4 (Good), 5 (Joyful)
  emotion: string; // e.g., 'Calm', 'Anxious', 'Grateful', 'Exhausted', etc.
  note?: string;
  tags: string[];
  distressFlag: boolean;
  createdAt: Date;
}

const MoodEntrySchema = new Schema<IMoodEntry>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    score: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    emotion: {
      type: String,
      required: true,
      trim: true
    },
    note: {
      type: String,
      trim: true
    },
    tags: [{
      type: String,
      trim: true
    }],
    distressFlag: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Compound index for fast queries by user sorted by time
MoodEntrySchema.index({ userId: 1, createdAt: -1 });

export const MoodEntry = mongoose.model<IMoodEntry>('MoodEntry', MoodEntrySchema);
