import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(new AppError('Validation failed.', 400, formattedErrors));
}
