import { getSupabaseAdmin } from '../supabaseAdmin';
import type { Exercise, WorkoutPlan } from '../../types/database';
import { AppError } from '../../utils/responseHelpers';

export interface WorkoutPlanWithExercises extends WorkoutPlan {
  exercises: Exercise[];
}

export async function getWeeklyPlans(userId: string): Promise<WorkoutPlanWithExercises[]> {
  const supabase = getSupabaseAdmin();
  const { data: plans, error } = await supabase
    .from('workout_plans')
    .select('*')
    .eq('user_id', userId)
    .order('day_of_week');

  if (error) {
    throw new AppError('Failed to fetch workout plans', 500, 'DB_ERROR', error.message);
  }

  if (!plans?.length) return [];

  const planIds = plans.map((p) => p.id);
  const { data: exercises, error: exError } = await supabase
    .from('exercises')
    .select('*')
    .in('workout_plan_id', planIds)
    .order('order_index');

  if (exError) {
    throw new AppError('Failed to fetch exercises', 500, 'DB_ERROR', exError.message);
  }

  return plans.map((plan) => ({
    ...plan,
    exercises: (exercises ?? []).filter((e) => e.workout_plan_id === plan.id),
  }));
}

export async function getPlanByDay(userId: string, dayOfWeek: number): Promise<WorkoutPlan | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('workout_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('day_of_week', dayOfWeek)
    .maybeSingle();

  return data;
}

export async function upsertWorkoutPlan(
  userId: string,
  dayOfWeek: number,
  planName: string,
  isRestDay: boolean,
): Promise<WorkoutPlan> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('workout_plans')
    .upsert(
      {
        user_id: userId,
        day_of_week: dayOfWeek,
        plan_name: planName,
        is_rest_day: isRestDay,
      },
      { onConflict: 'user_id,day_of_week' },
    )
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to save workout plan', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function createExercise(
  workoutPlanId: string,
  exercise: Omit<Exercise, 'id' | 'workout_plan_id' | 'created_at'>,
): Promise<Exercise> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('exercises')
    .insert({ workout_plan_id: workoutPlanId, ...exercise })
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to create exercise', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function updateExercise(
  exerciseId: string,
  updates: Partial<Exercise>,
): Promise<Exercise> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('exercises')
    .update(updates)
    .eq('id', exerciseId)
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to update exercise', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function deleteExercise(exerciseId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('exercises').delete().eq('id', exerciseId);
  if (error) {
    throw new AppError('Failed to delete exercise', 500, 'DB_ERROR', error.message);
  }
}

export async function getExerciseById(exerciseId: string): Promise<Exercise | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('exercises')
    .select('*')
    .eq('id', exerciseId)
    .maybeSingle();

  return data;
}

export async function verifyPlanOwnership(planId: string, userId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('workout_plans')
    .select('user_id')
    .eq('id', planId)
    .maybeSingle();

  return data?.user_id === userId;
}
