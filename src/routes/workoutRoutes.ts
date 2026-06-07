import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidatorMiddleware';
import {
  upsertWorkoutPlanSchema,
  createExerciseSchema,
  updateExerciseSchema,
  completeWorkoutSessionSchema,
} from '../types/apiRequests';
import {
  listPlans,
  upsertPlan,
  addExercise,
  patchExercise,
  removeExercise,
  completeSession,
  listLogs,
  getLogByDate,
} from '../controllers/workoutController';

const router = Router();

router.use(authMiddleware);

router.get('/plans', listPlans);
router.put('/plans/:dayOfWeek', validateRequest(upsertWorkoutPlanSchema), upsertPlan);
router.post('/plans/:planId/exercises', validateRequest(createExerciseSchema), addExercise);
router.patch('/exercises/:id', validateRequest(updateExerciseSchema), patchExercise);
router.delete('/exercises/:id', removeExercise);
router.post('/sessions/complete', validateRequest(completeWorkoutSessionSchema), completeSession);
router.get('/logs', listLogs);
router.get('/logs/:date', getLogByDate);

export default router;
