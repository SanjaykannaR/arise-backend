import rateLimit from 'express-rate-limit';

/** Global API rate limit */
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many requests', code: 'RATE_LIMIT' } },
});

/** Stricter limit for AI meal estimation endpoints */
export const mealEstimationRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many estimation requests. Try again in a minute.', code: 'RATE_LIMIT' },
  },
});
