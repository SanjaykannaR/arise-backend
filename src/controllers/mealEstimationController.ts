import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import {
  estimateMealFromImage,
  estimateMealFromText,
} from '../services/mealEstimationService';
import {
  incrementMealEstimationUsage,
  getMealEstimationUsage,
} from '../services/streakCalculationService';
import { getProfileById } from '../db/queries/userQueries';
import { getTodayInTimezone } from '../utils/dateHelpers';
import { sendSuccess } from '../utils/responseHelpers';

export async function estimateFromImage(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const today = getTodayInTimezone(timezone);

    await incrementMealEstimationUsage(userId, today);

    const { image_url } = req.body;
    const estimation = await estimateMealFromImage(image_url);

    const usage = await getMealEstimationUsage(userId, today);
    const limit = Number(process.env.MEAL_IMAGE_ESTIMATIONS_PER_DAY ?? 10);

    sendSuccess(res, {
      estimation,
      usage: { count: usage, limit, remaining: Math.max(0, limit - usage) },
    });
  } catch (err) {
    next(err);
  }
}

export async function estimateFromText(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { description } = req.body;
    const estimation = await estimateMealFromText(description);
    sendSuccess(res, { estimation });
  } catch (err) {
    next(err);
  }
}

export async function getEstimationUsage(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const today = getTodayInTimezone(timezone);
    const count = await getMealEstimationUsage(userId, today);
    const limit = Number(process.env.MEAL_IMAGE_ESTIMATIONS_PER_DAY ?? 10);

    sendSuccess(res, { count, limit, remaining: Math.max(0, limit - count) });
  } catch (err) {
    next(err);
  }
}
