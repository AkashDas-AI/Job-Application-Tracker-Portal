import { body, param, query } from 'express-validator';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/JobApplication.js';

export const ALLOWED_SORTS = [
  'newest',
  'oldest',
  'company_asc',
  'company_desc',
  'deadline_asc',
  'deadline_desc',
];

export const listApplicationsQueryValidation = [
  query('status')
    .optional()
    .isIn(['All', ...APPLICATION_STATUSES])
    .withMessage(`Status filter must be All or one of: ${APPLICATION_STATUSES.join(', ')}.`),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters.'),
  query('sort')
    .optional()
    .isIn(ALLOWED_SORTS)
    .withMessage(`Sort must be one of: ${ALLOWED_SORTS.join(', ')}.`),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be an integer >= 1.')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be an integer between 1 and 50.')
    .toInt(),
];

export const applicationIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid application ID format.'),
];

const commonFieldsValidation = (isUpdate = false) => [
  body('company')
    .if(() => !isUpdate)
    .trim()
    .notEmpty()
    .withMessage('Company name is required.')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters.'),
  body('company')
    .if(() => isUpdate)
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty.')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters.'),

  body('jobTitle')
    .if(() => !isUpdate)
    .trim()
    .notEmpty()
    .withMessage('Job title is required.')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters.'),
  body('jobTitle')
    .if(() => isUpdate)
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job title cannot be empty.')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters.'),

  body('location')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters.'),

  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}.`),

  body('salary')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Salary cannot exceed 60 characters.'),

  body('jobUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Job link must be a valid http:// or https:// URL.'),

  body('appliedDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Applied date must be a valid date.'),

  body('deadline')
    .optional({ nullable: true, values: 'falsy' })
    .isISO8601()
    .withMessage('Application deadline must be a valid date.'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters.'),

  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`),
];

export const createApplicationValidation = commonFieldsValidation(false);
export const updateApplicationValidation = commonFieldsValidation(true);
