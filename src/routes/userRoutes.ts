import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidatorMiddleware';
import { updateProfileSchema, updateGoalsSchema } from '../types/apiRequests';
import {
  getProfile,
  patchProfile,
  getGoals,
  patchGoals,
  getDashboard,
} from '../controllers/userController';

const router = Router();

router.use(authMiddleware);

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.patch('/profile', validateRequest(updateProfileSchema), patchProfile);
router.get('/goals', getGoals);
router.patch('/goals', validateRequest(updateGoalsSchema), patchGoals);

export default router;
