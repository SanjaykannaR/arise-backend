import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidatorMiddleware';
import {
  onboardingCalculateSchema,
  onboardingCompleteSchema,
} from '../types/apiRequests';
import {
  calculateMacros,
  completeOnboarding,
} from '../controllers/onboardingController';

const router = Router();

router.post(
  '/calculate',
  authMiddleware,
  validateRequest(onboardingCalculateSchema),
  calculateMacros,
);

router.post(
  '/complete',
  authMiddleware,
  validateRequest(onboardingCompleteSchema),
  completeOnboarding,
);

export default router;
