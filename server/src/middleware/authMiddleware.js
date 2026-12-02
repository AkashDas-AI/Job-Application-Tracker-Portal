import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { AUTH_COOKIE_NAME } from '../utils/cookies.js';
import { verifyAuthToken } from '../utils/jwt.js';

export async function protect(req, _res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const decoded = verifyAuthToken(token);
    if (!decoded?.sub) {
      return next(new AppError('Invalid authentication token payload.', 401));
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new AppError('User account no longer exists.', 401));
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
