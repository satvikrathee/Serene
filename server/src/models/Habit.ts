import mongoose, { Schema, Document } from 'mongoose';

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  icon?: string;
  frequency: 'daily' | 'weekdays' | 'weekends';
  category?: string;
  isActive: boolean;
  createdAt: Date;
}

const HabitSchema = new Schema<IHabit>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    icon: {
      type: String,
      default: 'sparkles'
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekdays', 'weekends'],
      default: 'daily'
    },
    category: {
      type: String,
      default: 'Mindfulness'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export const Habit = mongoose.model<IHabit>('Habit', HabitSchema);

export interface IHabitLog extends Document {
  habitId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD representing local day passed by client
  completed: boolean;
  createdAt: Date;
}

const HabitLogSchema = new Schema<IHabitLog>(
  {
    habitId: {
      type: Schema.Types.ObjectId,
      ref: 'Habit',
      required: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: {
      type: String,
      required: true
    },
    completed: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Compound unique index ensuring only 1 record per habit per day
HabitLogSchema.index({ habitId: 1, date: 1 }, { unique: true });

export const HabitLog = mongoose.model<IHabitLog>('HabitLog', HabitLogSchema);
