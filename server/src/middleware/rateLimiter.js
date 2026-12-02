import rateLimit from 'express-rate-limit';

/**
 * Factory for API rate limiting middleware.
 * Allows isolated test configuration without weakening production defaults.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = 'Too many requests from this IP, please try again later.',
} = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
      errors: [],
    },
  });
}

export const apiLimiter = createRateLimiter();

// Stricter rate limit for authentication attempts to mitigate brute-force attacks
export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many authentication attempts, please try again later.',
});
