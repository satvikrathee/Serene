import mongoose from 'mongoose';
import pino from 'pino';
import { connectDB } from '../config/db.js';
import { Affirmation, Prompt, Resource } from '../models/Content.js';
import { FALLBACK_RESOURCES } from '../controllers/contentController.js';

const logger = pino({ name: 'serene-seed' });

export const SEED_AFFIRMATIONS = [
  { text: "You are allowed to take up space exactly as you are.", category: "Self-Compassion" },
  { text: "Your worth is not measured by your productivity today.", category: "Peace" },
  { text: "Breathing in calm, releasing what is not mine to carry.", category: "Mindfulness" },
  { text: "It is okay to rest without earning it first.", category: "Self-Care" },
  { text: "One gentle step at a time is more than enough.", category: "Hope" },
  { text: "You have survived all of your hardest days so far.", category: "Resilience" },
  { text: "Peace is a quiet choice you can return to at any moment.", category: "Calm" },
  { text: "Your feelings are valid, and they are allowed to change.", category: "Emotional Health" },
  { text: "Be kind to the version of you that is trying to figure things out.", category: "Kindness" },
  { text: "You do not need to have all the answers right now.", category: "Surrender" },
  { text: "Gentle patience with yourself creates room for healing.", category: "Healing" },
  { text: "There is immense strength in choosing softness over harshness.", category: "Strength" },
  { text: "You are deserving of love, respect, and deep peaceful rest.", category: "Self-Worth" },
  { text: "Let go of who you think you're supposed to be and embrace who you are.", category: "Authenticity" },
  { text: "The noise around you does not define the stillness within you.", category: "Quietude" },
  { text: "Every breath you take is a small celebration of life.", category: "Gratitude" },
  { text: "Small daily pauses add up to a grounded and joyful life.", category: "Habits" },
  { text: "You can acknowledge your thoughts without becoming them.", category: "Clarity" },
  { text: "May your heart feel lighter and your shoulders drop low.", category: "Relaxation" },
  { text: "You are doing much better than you give yourself credit for.", category: "Encouragement" },
  { text: "Today is a new canvas untouched by yesterday's shadows.", category: "New Beginnings" },
  { text: "It takes courage to ask for rest when the world asks for speed.", category: "Courage" },
  { text: "You are safe in this quiet moment.", category: "Grounding" },
  { text: "Befriend yourself as you would a dear, cherished friend.", category: "Friendship" },
  { text: "Growth is rarely linear, and that is completely natural.", category: "Growth" },
  { text: "Honor what your body is whispering to you today.", category: "Body Wisdom" },
  { text: "Nothing is permanent, not even the heavy clouds.", category: "Perspective" },
  { text: "Give yourself grace as you learn and unlearn.", category: "Grace" },
  { text: "Your light is valuable simply because it is yours.", category: "Light" },
  { text: "Sink into this moment; you are held, you are worthy, you are home.", category: "Warmth" }
];

export const SEED_PROMPTS = [
  { question: "What is one small thing that brought you unexpected comfort today?", category: "Gratitude" },
  { question: "What is a boundary you can set today to protect your peace of mind?", category: "Boundaries" },
  { question: "If you spoke to yourself with unconditional kindness today, what would you say?", category: "Self-Compassion" },
  { question: "Name three physical sensations you feel right now in your body.", category: "Grounding" },
  { question: "What is an expectation you are willing to gently set down today?", category: "Surrender" },
  { question: "Who or what has made you smile recently, even for just a second?", category: "Joy" },
  { question: "How can you show yourself patience when things do not go as planned?", category: "Patience" },
  { question: "What does rest feel like for your body and your mind right now?", category: "Rest" },
  { question: "Write a letter of gratitude to a past version of yourself.", category: "Healing" },
  { question: "What is a simple sensory pleasure you enjoyed recently (a scent, warm tea, a breeze)?", category: "Mindfulness" },
  { question: "What emotion is taking up the most space right now, and how can you hold it gently?", category: "Emotional Check-in" },
  { question: "What is something you used to worry about that ended up turning out okay?", category: "Perspective" },
  { question: "If your energy was a weather forecast today, what would it look like?", category: "Metaphor" },
  { question: "What is one kind thought you can keep in your pocket for later today?", category: "Anchor" },
  { question: "Where do you feel safest, and what does that place smell and look like?", category: "Safe Space" },
  { question: "What is a habit or ritual that anchors you when life feels chaotic?", category: "Rituals" },
  { question: "What words would bring you the deepest reassurance right now?", category: "Comfort" },
  { question: "What is something beautiful you saw recently that cost nothing?", category: "Simplicity" },
  { question: "How can you be a softer home for yourself this evening?", category: "Softness" },
  { question: "What does your inner child need to hear from you today?", category: "Inner Child" },
  { question: "What is one thing you can forgive yourself for from this past week?", category: "Forgiveness" },
  { question: "What is a song, sound, or melody that brings you back to your center?", category: "Sound" },
  { question: "Name three things in your immediate surroundings that you are thankful for.", category: "Presence" },
  { question: "How does deep, unhurried breathing change your physical state right now?", category: "Somatic" },
  { question: "What is one gentle intention you wish to carry into tomorrow?", category: "Intention" },
  { question: "What is a hobby or small pastime that makes time stand quietly still?", category: "Play" },
  { question: "What is a truth about yourself that you are proud of?", category: "Self-Knowledge" },
  { question: "When did you last feel deeply at ease, and what contributed to it?", category: "Ease" },
  { question: "What would happen if you gave yourself full permission to do nothing for 15 minutes?", category: "Stillness" },
  { question: "What is a gentle hope you hold for your journey forward?", category: "Hope" }
];

export async function seedDatabase() {
  try {
    logger.info('Starting idempotent seed script...');
    await connectDB();

    // Seed Affirmations
    for (const aff of SEED_AFFIRMATIONS) {
      await Affirmation.findOneAndUpdate(
        { text: aff.text },
        { $set: aff },
        { upsert: true, new: true }
      );
    }
    logger.info(`Seeded ${SEED_AFFIRMATIONS.length} affirmations.`);

    // Seed Prompts
    for (const p of SEED_PROMPTS) {
      await Prompt.findOneAndUpdate(
        { question: p.question },
        { $set: p },
        { upsert: true, new: true }
      );
    }
    logger.info(`Seeded ${SEED_PROMPTS.length} journal prompts.`);

    // Seed Crisis Resources
    for (const res of FALLBACK_RESOURCES) {
      await Resource.findOneAndUpdate(
        { name: res.name, country: res.country },
        { $set: res },
        { upsert: true, new: true }
      );
    }
    logger.info(`Seeded crisis resources including Tele-MANAS (14416).`);

    logger.info('Database seeding completed successfully.');
  } catch (err) {
    logger.error({ err }, 'Error during database seeding:');
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

// Allow direct CLI execution
if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  seedDatabase().then(() => process.exit(0)).catch(() => process.exit(1));
}
