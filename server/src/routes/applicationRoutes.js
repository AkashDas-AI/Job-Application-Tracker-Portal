import { Router } from 'express';
import {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  applicationIdParamValidation,
  createApplicationValidation,
  listApplicationsQueryValidation,
  updateApplicationValidation,
} from '../validators/applicationValidators.js';

const router = Router();

router.use(protect);

router.get('/', listApplicationsQueryValidation, validateRequest, getApplications);
router.post('/', verifyCsrf, createApplicationValidation, validateRequest, createApplication);
router.get('/:id', applicationIdParamValidation, validateRequest, getApplicationById);
router.patch(
  '/:id',
  verifyCsrf,
  applicationIdParamValidation,
  updateApplicationValidation,
  validateRequest,
  updateApplication
);
router.delete('/:id', verifyCsrf, applicationIdParamValidation, validateRequest, deleteApplication);

export default router;
