import mongoose from 'mongoose';
import pino from 'pino';
import { config } from './env.js';

const logger = pino({
  name: 'serene-db',
  level: config.isProduction ? 'info' : 'debug'
});

export async function connectDB(retries = 5, delayMs = 3000): Promise<typeof mongoose | null> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      logger.info(`Connecting to MongoDB (Attempt ${attempt}/${retries})...`);
      const conn = await mongoose.connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 10000,
      });
      logger.info('Connected to MongoDB successfully');
      return conn;
    } catch (err) {
      logger.error({ err }, `MongoDB connection attempt ${attempt} failed.`);
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, delayMs));
      }
    }
  }
  logger.warn('Could not establish persistent MongoDB connection. Continuing for in-memory or fallback mode.');
  return null;
}
