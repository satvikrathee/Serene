import mongoose, { Schema, Document } from 'mongoose';

export interface IJournalEntry extends Document {
  userId: mongoose.Types.ObjectId;
  promptText?: string;
  encryptedContent: string;
  iv: string;
  authTag: string;
  moodTag?: string;
  distressFlag: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const JournalEntrySchema = new Schema<IJournalEntry>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    promptText: {
      type: String,
      trim: true
    },
    encryptedContent: {
      type: String,
      required: true
    },
    iv: {
      type: String,
      required: true
    },
    authTag: {
      type: String,
      required: true
    },
    moodTag: {
      type: String,
      default: 'Reflective'
    },
    distressFlag: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

JournalEntrySchema.index({ userId: 1, createdAt: -1 });

export const JournalEntry = mongoose.model<IJournalEntry>('JournalEntry', JournalEntrySchema);
