import { Request, Response, NextFunction } from 'express';

// Minimal in-memory fixed-window limiter for auth endpoints.
// Note: per-instance only; use a shared store if the API is scaled out.
export const rateLimit = (max: number, windowMs: number) => {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip ?? 'unknown';
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    entry.count += 1;
    if (entry.count > max) {
      res.status(429).json({
        success: false,
        message: 'Too many attempts. Please try again later.',
      });
      return;
    }
    next();
  };
};
