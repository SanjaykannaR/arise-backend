import { getSupabaseAdmin } from '../supabaseAdmin';
import type { Meal } from '../../types/database';
import type { DailyTotals } from '../../types/apiResponses';
import { sumMacros } from '../../utils/macroCalculator';
import { AppError } from '../../utils/responseHelpers';
import { getProfileById } from './userQueries';

export async function getMealsByDate(userId: string, date: string): Promise<Meal[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)
    .order('created_at');

  if (error) {
    throw new AppError('Failed to fetch meals', 500, 'DB_ERROR', error.message);
  }

  return data ?? [];
}

export async function createMeal(
  userId: string,
  meal: Omit<Meal, 'id' | 'user_id' | 'created_at'>,
): Promise<Meal> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('meals')
    .insert({ user_id: userId, ...meal })
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to create meal', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function updateMeal(
  mealId: string,
  updates: Partial<Meal>,
): Promise<Meal> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('meals')
    .update(updates)
    .eq('id', mealId)
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to update meal', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function deleteMeal(mealId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('meals').delete().eq('id', mealId);
  if (error) {
    throw new AppError('Failed to delete meal', 500, 'DB_ERROR', error.message);
  }
}

export async function getMealById(mealId: string): Promise<Meal | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('meals')
    .select('*')
    .eq('id', mealId)
    .maybeSingle();

  return data;
}

export async function getDailyTotals(userId: string, date: string): Promise<DailyTotals> {
  const meals = await getMealsByDate(userId, date);
  const totals = sumMacros(meals);
  const profile = await getProfileById(userId);

  return {
    date,
    ...totals,
    meal_count: meals.length,
    goals: {
      daily_calorie_target: profile?.daily_calorie_target ?? 0,
      protein_target_g: profile?.protein_target_g ?? 0,
      carb_target_g: profile?.carb_target_g ?? 0,
      fat_target_g: profile?.fat_target_g ?? 0,
    },
  };
}
