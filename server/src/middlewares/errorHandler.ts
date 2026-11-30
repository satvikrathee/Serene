import { Request, Response, NextFunction } from 'express';
import pino from 'pino';

const logger = pino({ name: 'serene-error' });

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction): void {
  // Never log sensitive contents like passwords, tokens, or plain journals
  logger.error({
    method: req.method,
    url: req.originalUrl,
    message: err.message,
    status: err.status || 500
  });

  const statusCode = err.status || 500;
  const message = statusCode === 500 ? 'A gentle error occurred. Please try again soon.' : err.message;

  res.status(statusCode).json({ error: message });
}
