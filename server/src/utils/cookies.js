import env from '../config/env.js';

export const AUTH_COOKIE_NAME = 'access_token';
export const CSRF_COOKIE_NAME = 'csrf_token';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function getAuthCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: env.cookieSecure || isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_MS,
  };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
}

export function clearAuthCookie(res) {
  const { maxAge: _unused, ...clearOptions } = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);
}

export function getCsrfCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: env.cookieSecure || isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  };
}

export function setCsrfCookie(res, token) {
  res.cookie(CSRF_COOKIE_NAME, token, getCsrfCookieOptions());
}
