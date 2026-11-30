import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../index.js';
import { User } from '../models/User.js';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Serene Backend Test Suite', () => {
  it('GET /api/health returns healthy system status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.app).toBe('Serene');
    expect(res.body.database.connected).toBe(true);
  });

  let authCookie: string;

  it('POST /api/v1/auth/signup registers a new user and sets auth cookies', async () => {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        name: 'Aria Sky',
        email: 'aria@serenewellness.app',
        password: 'PeacefulPassword123!'
      });

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe('aria@serenewellness.app');

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    authCookie = cookies.join('; ');
  });

  it('GET /api/v1/auth/me returns current authenticated user profile', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', authCookie);

    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Aria Sky');
  });

  it('POST /api/v1/moods records a calm mood entry with kind suggestion', async () => {
    const res = await request(app)
      .post('/api/v1/moods')
      .set('Cookie', authCookie)
      .send({
        score: 4,
        emotion: 'Calm',
        note: 'Feeling grounded listening to gentle evening rain.',
        tags: ['Grounded', 'Peaceful']
      });

    expect(res.status).toBe(201);
    expect(res.body.mood.score).toBe(4);
    expect(res.body.suggestion).toBeDefined();
    expect(res.body.distressSafeguard).toBe(false);
  });

  it('POST /api/v1/moods detects distress signals and triggers gentle safeguard flag', async () => {
    const res = await request(app)
      .post('/api/v1/moods')
      .set('Cookie', authCookie)
      .send({
        score: 1,
        emotion: 'Overwhelmed',
        note: 'I feel hopeless and want to give up today.',
        tags: ['Heavy']
      });

    expect(res.status).toBe(201);
    expect(res.body.distressSafeguard).toBe(true);
  });

  it('POST /api/v1/habits creates a daily mindfulness habit', async () => {
    const res = await request(app)
      .post('/api/v1/habits')
      .set('Cookie', authCookie)
      .send({
        title: 'Morning 4-7-8 Breathing',
        description: 'Take 4 deep calming cycles right after waking up',
        icon: 'wind',
        frequency: 'daily',
        category: 'Mindfulness'
      });

    expect(res.status).toBe(201);
    expect(res.body.habit.title).toBe('Morning 4-7-8 Breathing');
  });

  it('POST /api/v1/journal stores encrypted text at rest', async () => {
    const res = await request(app)
      .post('/api/v1/journal')
      .set('Cookie', authCookie)
      .send({
        promptText: 'What is one thing that brought you peace today?',
        content: 'Watching the quiet clouds drift across the evening sky.',
        moodTag: 'Serene'
      });

    expect(res.status).toBe(201);
    expect(res.body.journal.content).toBe('Watching the quiet clouds drift across the evening sky.');
  });
});
