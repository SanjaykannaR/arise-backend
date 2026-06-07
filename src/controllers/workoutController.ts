import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { routeParam } from '../utils/routeParam';
import {
  getWeeklyPlans,
  upsertWorkoutPlan,
  createExercise,
  updateExercise,
  deleteExercise,
  getExerciseById,
  verifyPlanOwnership,
} from '../db/queries/workoutQueries';
import {
  completeWorkoutSession,
  getWorkoutLogs,
  getWorkoutLogByDate,
} from '../services/workoutSessionService';
import { sendSuccess, AppError } from '../utils/responseHelpers';
import type { CompleteWorkoutSessionInput } from '../types/apiRequests';

export async function listPlans(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const plans = await getWeeklyPlans(getAuth(req).userId);
    sendSuccess(res, plans);
  } catch (err) {
    next(err);
  }
}

export async function upsertPlan(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const dayOfWeek = parseInt(routeParam(req.params.dayOfWeek), 10);
    if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      throw new AppError('Invalid day_of_week (0-6)', 400, 'INVALID_PARAM');
    }

    const { plan_name, is_rest_day } = req.body;
    const plan = await upsertWorkoutPlan(
      getAuth(req).userId,
      dayOfWeek,
      plan_name,
      is_rest_day ?? false,
    );
    sendSuccess(res, plan);
  } catch (err) {
    next(err);
  }
}

export async function addExercise(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const planId = routeParam(req.params.planId);
    const owned = await verifyPlanOwnership(planId, getAuth(req).userId);
    if (!owned) throw new AppError('Workout plan not found', 404, 'NOT_FOUND');

    const exercise = await createExercise(planId, req.body);
    sendSuccess(res, exercise, 201);
  } catch (err) {
    next(err);
  }
}

export async function patchExercise(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const exerciseId = routeParam(req.params.id);
    const exercise = await getExerciseById(exerciseId);
    if (!exercise) throw new AppError('Exercise not found', 404, 'NOT_FOUND');

    const owned = await verifyPlanOwnership(exercise.workout_plan_id, getAuth(req).userId);
    if (!owned) throw new AppError('Exercise not found', 404, 'NOT_FOUND');

    const updated = await updateExercise(exerciseId, req.body);
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function removeExercise(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const exerciseId = routeParam(req.params.id);
    const exercise = await getExerciseById(exerciseId);
    if (!exercise) throw new AppError('Exercise not found', 404, 'NOT_FOUND');

    const owned = await verifyPlanOwnership(exercise.workout_plan_id, getAuth(req).userId);
    if (!owned) throw new AppError('Exercise not found', 404, 'NOT_FOUND');

    await deleteExercise(exerciseId);
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function completeSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const log = await completeWorkoutSession(
      getAuth(req).userId,
      req.body as CompleteWorkoutSessionInput,
    );
    sendSuccess(res, log, 201);
  } catch (err) {
    next(err);
  }
}

export async function listLogs(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const logs = await getWorkoutLogs(getAuth(req).userId, from, to);
    sendSuccess(res, logs);
  } catch (err) {
    next(err);
  }
}

export async function getLogByDate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const log = await getWorkoutLogByDate(getAuth(req).userId, routeParam(req.params.date));
    sendSuccess(res, log);
  } catch (err) {
    next(err);
  }
}
