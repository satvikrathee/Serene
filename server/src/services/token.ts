import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Response } from 'express';
import { config } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import mongoose from 'mongoose';

export interface TokenPayload {
  userId: string;
  email: string;
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '15m' });
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwtRefreshSecret, { expiresIn: '7d' });
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function storeRefreshToken(userId: string | mongoose.Types.ObjectId, refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await RefreshToken.create({
    userId,
    tokenHash,
    expiresAt
  });
}

export function setTokenCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie('accessToken', accessToken, {
    ...config.cookieOptions,
    maxAge: 15 * 60 * 1000 // 15 mins
  });

  res.cookie('refreshToken', refreshToken, {
    ...config.cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
}

export function clearTokenCookies(res: Response) {
  res.clearCookie('accessToken', {
    httpOnly: config.cookieOptions.httpOnly,
    secure: config.cookieOptions.secure,
    sameSite: config.cookieOptions.sameSite,
    path: config.cookieOptions.path
  });
  res.clearCookie('refreshToken', {
    httpOnly: config.cookieOptions.httpOnly,
    secure: config.cookieOptions.secure,
    sameSite: config.cookieOptions.sameSite,
    path: config.cookieOptions.path
  });
}
