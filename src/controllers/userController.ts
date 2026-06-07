import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { getProfileById, updateProfile } from '../db/queries/userQueries';
import { sendSuccess, AppError } from '../utils/responseHelpers';
import type { UpdateGoalsInput, UpdateProfileInput } from '../types/apiRequests';

export async function getProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await getProfileById(getAuth(req).userId);
    if (!profile) {
      throw new AppError('Profile not found. Complete onboarding first.', 404, 'NOT_FOUND');
    }
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

export async function patchProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateProfileInput;
    const profile = await updateProfile(getAuth(req).userId, body);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

export async function getGoals(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const profile = await getProfileById(getAuth(req).userId);
    if (!profile) {
      throw new AppError('Profile not found', 404, 'NOT_FOUND');
    }
    sendSuccess(res, {
      daily_calorie_target: profile.daily_calorie_target,
      protein_target_g: profile.protein_target_g,
      carb_target_g: profile.carb_target_g,
      fat_target_g: profile.fat_target_g,
    });
  } catch (err) {
    next(err);
  }
}

export async function patchGoals(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as UpdateGoalsInput;
    const profile = await updateProfile(getAuth(req).userId, body);
    sendSuccess(res, {
      daily_calorie_target: profile.daily_calorie_target,
      protein_target_g: profile.protein_target_g,
      carb_target_g: profile.carb_target_g,
      fat_target_g: profile.fat_target_g,
    });
  } catch (err) {
    next(err);
  }
}

export async function getDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const { getTodayInTimezone, jsWeekdayFromDate } = await import('../utils/dateHelpers');
    const { getDailyTotals } = await import('../db/queries/dietQueries');
    const { getStreak } = await import('../db/queries/streakQueries');
    const { getJournalByDate } = await import('../db/queries/journalQueries');
    const { getWorkoutLogByDate } = await import('../services/workoutSessionService');
    const { getPlanByDay } = await import('../db/queries/workoutQueries');

    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const today = getTodayInTimezone(timezone);
    const dayOfWeek = jsWeekdayFromDate(today, timezone);

    const [diet, streak, journal, workoutLog, plan] = await Promise.all([
      getDailyTotals(userId, today),
      getStreak(userId),
      getJournalByDate(userId, today),
      getWorkoutLogByDate(userId, today),
      getPlanByDay(userId, dayOfWeek),
    ]);

    sendSuccess(res, {
      date: today,
      diet,
      workout: {
        planned: !!plan,
        completed: workoutLog?.completed ?? false,
        plan_name: plan?.plan_name ?? null,
        is_rest_day: plan?.is_rest_day ?? false,
      },
      streak: {
        current: streak?.current_streak ?? 0,
        longest: streak?.longest_streak ?? 0,
      },
      journal: {
        has_entry: !!journal?.content,
        preview: journal?.content?.slice(0, 100) ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}
