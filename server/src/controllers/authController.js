import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAuthToken } from '../utils/jwt.js';
import { setAuthCookie, clearAuthCookie, setCsrfCookie } from '../utils/cookies.js';
import { generateCsrfToken } from '../middleware/csrfMiddleware.js';

function toSafeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function getCsrfToken(_req, res) {
  const csrfToken = generateCsrfToken();
  setCsrfCookie(res, csrfToken);
  res.status(200).json({
    success: true,
    csrfToken,
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      passwordHash,
    });

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      user: toSafeUser(user),
    });
  } catch (error) {
    // Handle concurrent registration duplicate-key race condition safely
    if (error?.code === 11000) {
      return next(new AppError('An account with this email already exists.', 409));
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    const isMatch = user ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const token = signAuthToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      user: toSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export function getMe(req, res) {
  res.status(200).json({
    success: true,
    user: toSafeUser(req.user),
  });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}
