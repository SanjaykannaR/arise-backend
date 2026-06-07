import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidatorMiddleware';
import { mealEstimationRateLimiter } from '../middleware/rateLimitMiddleware';
import {
  estimateFromImageSchema,
  estimateFromTextSchema,
} from '../types/apiRequests';
import {
  estimateFromImage,
  estimateFromText,
  getEstimationUsage,
} from '../controllers/mealEstimationController';

const router = Router();

router.use(authMiddleware);

router.get('/usage', getEstimationUsage);
router.post(
  '/estimate-from-image',
  mealEstimationRateLimiter,
  validateRequest(estimateFromImageSchema),
  estimateFromImage,
);
router.post(
  '/estimate-from-text',
  mealEstimationRateLimiter,
  validateRequest(estimateFromTextSchema),
  estimateFromText,
);

export default router;
