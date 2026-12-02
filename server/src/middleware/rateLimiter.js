import rateLimit from 'express-rate-limit';

/**
 * Factory for API rate limiting middleware.
 * Allows isolated test configuration without weakening production defaults.
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 100 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
      errors: [],
    },
  });
}

export const apiLimiter = createRateLimiter();
