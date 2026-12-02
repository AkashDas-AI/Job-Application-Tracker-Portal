import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import AppError from './AppError.js';

const JWT_ALGORITHM = 'HS256';

export function signAuthToken(userId, options = {}) {
  const secret = options.secret || env.jwtSecret;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign({ sub: String(userId) }, secret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: options.expiresIn || env.jwtExpiresIn,
  });
}

export function verifyAuthToken(token, options = {}) {
  const secret = options.secret || env.jwtSecret;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }

  try {
    return jwt.verify(token, secret, {
      algorithms: [JWT_ALGORITHM],
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Authentication session expired. Please log in again.', 401);
    }
    throw new AppError('Invalid authentication token.', 401);
  }
}
