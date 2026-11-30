import crypto from 'crypto';
import { config } from '../config/env.js';

// Algorithm: AES-256-GCM
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

function getKey(): Buffer {
  let key: Buffer;
  try {
    key = Buffer.from(config.encryptionKey, 'base64');
    if (key.length !== 32) {
      key = crypto.createHash('sha256').update(config.encryptionKey).digest();
    }
  } catch {
    key = crypto.createHash('sha256').update(config.encryptionKey).digest();
  }
  return key;
}

export function encryptText(plainText: string): { encryptedContent: string; iv: string; authTag: string } {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);

  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return {
    encryptedContent: encrypted,
    iv: iv.toString('hex'),
    authTag
  };
}

export function decryptText(encryptedContent: string, ivHex: string, authTagHex: string): string {
  try {
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedContent, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    return '[Encrypted entry cannot be decrypted]';
  }
}
