import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidatorMiddleware';
import { createMealSchema, updateMealSchema } from '../types/apiRequests';
import {
  listMeals,
  addMeal,
  patchMeal,
  removeMeal,
  dailyTotals,
} from '../controllers/dietController';

const router = Router();

router.use(authMiddleware);

router.get('/meals', listMeals);
router.post('/meals', validateRequest(createMealSchema), addMeal);
router.patch('/meals/:id', validateRequest(updateMealSchema), patchMeal);
router.delete('/meals/:id', removeMeal);
router.get('/daily-totals', dailyTotals);

export default router;
