import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import path from 'path';
import mongoose from 'mongoose';
import pino from 'pino';
import pinoHttp from 'pino-http';

import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import moodRoutes from './routes/moodRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import journalRoutes from './routes/journalRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const logger = pino({
  name: 'serene-api',
  level: config.isProduction ? 'info' : 'debug'
});

export const app = express();

// Security Headers with Helmet
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

// Compression
app.use(compression());

// CORS Configuration supporting Cloudflare Workers, Render, and Local Dev
const allowedOrigins = [
  config.clientOrigin,
  'https://serene.satvikrathee.workers.dev',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:5000',
  'http://127.0.0.1:5173'
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.workers.dev') || origin.endsWith('.onrender.com') || !config.isProduction) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// Body parsers with request size limits
app.use(express.json({ limit: '500kb' }));
app.use(express.urlencoded({ extended: true, limit: '500kb' }));
app.use(cookieParser());

// Sanitize against NoSQL injection
app.use(mongoSanitize());

// Safe request logger
app.use(
  (pinoHttp as any)({
    logger,
    autoLogging: {
      ignore: (req: Request) => req.url === '/api/health'
    },
    serializers: {
      req: (req: any) => ({
        method: req.method,
        url: req.url
      })
    }
  })
);

// Health Check for Render
app.get('/api/health', (_req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState;
  const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  const isHealthy = dbState === 1 || dbState === 2;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'healthy' : 'degraded',
    app: config.appName,
    timestamp: new Date().toISOString(),
    database: {
      state: states[dbState] || 'Unknown',
      connected: dbState === 1
    }
  });
});

// Mount API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/moods', moodRoutes);
app.use('/api/v1/habits', habitRoutes);
app.use('/api/v1/journal', journalRoutes);
app.use('/api/v1', contentRoutes);

// Serve built client in production or when dist exists
const possibleClientDistPaths = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(__dirname, '../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
  path.resolve(process.cwd(), '../client/dist')
];

let clientDistPath = possibleClientDistPaths.find(p => {
  try {
    return require('fs').existsSync(path.join(p, 'index.html'));
  } catch {
    return false;
  }
}) || path.resolve(process.cwd(), 'client/dist');

app.use(express.static(clientDistPath));

app.get('*', (req: Request, res: Response, next) => {
  if (req.originalUrl.startsWith('/api')) {
    res.status(404).json({ error: 'Endpoint not found' });
    return;
  }
  const indexPath = path.join(clientDistPath, 'index.html');
  res.sendFile(indexPath, err => {
    if (err) {
      next();
    }
  });
});

// Centralized Error Handler
app.use(errorHandler);

// Graceful Shutdown & Server boot
export async function startServer() {
  await connectDB();

  const server = app.listen(config.port, '0.0.0.0', () => {
    logger.info(`✨ ${config.appName} server listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  });

  const gracefulClose = async (signal: string) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      logger.info('HTTP server closed.');
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close(false);
        logger.info('MongoDB connection closed.');
      }
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulClose('SIGTERM'));
  process.on('SIGINT', () => gracefulClose('SIGINT'));

  return server;
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}
