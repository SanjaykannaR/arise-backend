import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { calculateUserTargets } from '../services/calorieCalculationService';
import { upsertProfile, getUserEmail } from '../db/queries/userQueries';
import { sendSuccess } from '../utils/responseHelpers';
import type { OnboardingCalculateInput, OnboardingCompleteInput } from '../types/apiRequests';

export async function calculateMacros(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = calculateUserTargets(req.body as OnboardingCalculateInput);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

export async function completeOnboarding(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = req.body as OnboardingCompleteInput;
    const targets = calculateUserTargets(body);
    const userId = getAuth(req).userId;
    const email = await getUserEmail(userId);

    const profile = await upsertProfile(userId, email ?? undefined, {
      name: body.name ?? null,
      avatar_url: null,
      weight_kg: targets.inputs.weight_kg,
      height_cm: targets.inputs.height_cm,
      age: body.age,
      sex: body.sex,
      activity_level: body.activity_level,
      goal: body.goal,
      unit_preference: body.units,
      timezone: body.timezone,
      daily_calorie_target: targets.daily_calorie_target,
      protein_target_g: targets.protein_target_g,
      carb_target_g: targets.carb_target_g,
      fat_target_g: targets.fat_target_g,
      onboarding_completed: true,
    });

    sendSuccess(res, { profile, calculation: targets }, 201);
  } catch (err) {
    next(err);
  }
}
