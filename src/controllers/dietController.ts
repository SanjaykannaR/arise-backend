import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { routeParam } from '../utils/routeParam';
import {
  getMealsByDate,
  createMeal,
  updateMeal,
  deleteMeal,
  getMealById,
  getDailyTotals,
} from '../db/queries/dietQueries';
import { getProfileById } from '../db/queries/userQueries';
import { recordActivity } from '../services/streakCalculationService';
import { getTodayInTimezone } from '../utils/dateHelpers';
import { sendSuccess, AppError } from '../utils/responseHelpers';
import type { CreateMealInput } from '../types/apiRequests';

export async function listMeals(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const date = (req.query.date as string) ?? getTodayInTimezone(timezone);
    const meals = await getMealsByDate(userId, date);
    sendSuccess(res, meals);
  } catch (err) {
    next(err);
  }
}

export async function addMeal(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const body = req.body as CreateMealInput;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const date = body.date ?? getTodayInTimezone(timezone);

    const meal = await createMeal(userId, {
      date,
      meal_name: body.meal_name,
      calories: body.calories,
      protein_g: body.protein_g,
      carb_g: body.carb_g,
      fat_g: body.fat_g,
      logged_via: body.logged_via ?? 'text',
      image_url: body.image_url ?? null,
    });

    await recordActivity(userId, date, 'meal');
    sendSuccess(res, meal, 201);
  } catch (err) {
    next(err);
  }
}

export async function patchMeal(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const mealId = routeParam(req.params.id);
    const meal = await getMealById(mealId);
    if (!meal || meal.user_id !== getAuth(req).userId) {
      throw new AppError('Meal not found', 404, 'NOT_FOUND');
    }
    const updated = await updateMeal(mealId, req.body);
    sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
}

export async function removeMeal(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const mealId = routeParam(req.params.id);
    const meal = await getMealById(mealId);
    if (!meal || meal.user_id !== getAuth(req).userId) {
      throw new AppError('Meal not found', 404, 'NOT_FOUND');
    }
    await deleteMeal(mealId);
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function dailyTotals(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const date = (req.query.date as string) ?? getTodayInTimezone(timezone);
    const totals = await getDailyTotals(userId, date);
    sendSuccess(res, totals);
  } catch (err) {
    next(err);
  }
}
