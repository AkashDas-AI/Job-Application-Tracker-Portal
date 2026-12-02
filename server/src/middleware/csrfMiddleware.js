import crypto from 'node:crypto';
import env from '../config/env.js';
import AppError from '../utils/AppError.js';
import { CSRF_COOKIE_NAME } from '../utils/cookies.js';

function getCsrfKey() {
  return crypto.createHmac('sha256', env.jwtSecret).update('csrf-token-signing-key').digest();
}

export function generateCsrfToken() {
  const nonce = crypto.randomBytes(32).toString('hex');
  const signature = crypto.createHmac('sha256', getCsrfKey()).update(nonce).digest('hex');
  return `${nonce}.${signature}`;
}

function isValidSignedCsrfToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [nonce, providedSig] = parts;
  if (!nonce || !providedSig) return false;

  const expectedSig = crypto.createHmac('sha256', getCsrfKey()).update(nonce).digest('hex');
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

/**
 * Signed Double-Submit Cookie CSRF protection for state-changing cookie-authenticated requests.
 */
export function verifyCsrf(req, _res, next) {
  const origin = req.get('origin');
  if (origin && origin !== env.clientUrl) {
    return next(new AppError('Origin not allowed by CSRF policy.', 403));
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get('X-CSRF-Token');

  if (!cookieToken || !headerToken) {
    return next(new AppError('Missing CSRF token.', 403));
  }

  const cookieBuf = Buffer.from(cookieToken, 'utf8');
  const headerBuf = Buffer.from(headerToken, 'utf8');
  if (
    cookieBuf.length !== headerBuf.length ||
    !crypto.timingSafeEqual(cookieBuf, headerBuf) ||
    !isValidSignedCsrfToken(cookieToken)
  ) {
    return next(new AppError('Invalid CSRF token.', 403));
  }

  return next();
}
