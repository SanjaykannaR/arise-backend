import type { CompleteWorkoutSessionInput } from '../types/apiRequests';
import type { WorkoutLog } from '../types/database';
import { getSupabaseAdmin } from '../db/supabaseAdmin';
import { recordActivity } from './streakCalculationService';
import { AppError } from '../utils/responseHelpers';

export async function completeWorkoutSession(
  userId: string,
  input: CompleteWorkoutSessionInput,
): Promise<WorkoutLog> {
  const supabase = getSupabaseAdmin();

  const { data: plan, error: planError } = await supabase
    .from('workout_plans')
    .select('id, user_id')
    .eq('id', input.workout_plan_id)
    .single();

  if (planError || !plan || plan.user_id !== userId) {
    throw new AppError('Workout plan not found', 404, 'NOT_FOUND');
  }

  const { data: log, error } = await supabase
    .from('workout_logs')
    .insert({
      user_id: userId,
      workout_plan_id: input.workout_plan_id,
      date: input.date,
      completed: true,
      exercises_done: input.exercises_done,
    })
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to save workout log', 500, 'DB_ERROR', error.message);
  }

  await recordActivity(userId, input.date, 'workout');

  return log;
}

export async function getWorkoutLogByDate(
  userId: string,
  date: string,
): Promise<WorkoutLog | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

export async function getWorkoutLogs(
  userId: string,
  from?: string,
  to?: string,
): Promise<WorkoutLog[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('workout_logs')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (from) query = query.gte('date', from);
  if (to) query = query.lte('date', to);

  const { data, error } = await query;
  if (error) {
    throw new AppError('Failed to fetch workout logs', 500, 'DB_ERROR', error.message);
  }

  return data ?? [];
}
