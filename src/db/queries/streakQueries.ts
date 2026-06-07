import { getSupabaseAdmin } from '../supabaseAdmin';
import type { Streak } from '../../types/database';
import type { StreakCalendarDay } from '../../types/apiResponses';
import { AppError } from '../../utils/responseHelpers';

export async function getStreak(userId: string): Promise<Streak | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('streaks')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw new AppError('Failed to fetch streak', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function getStreakCalendar(
  userId: string,
  from: string,
  to: string,
): Promise<StreakCalendarDay[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('streak_events')
    .select('date, activity_types')
    .eq('user_id', userId)
    .gte('date', from)
    .lte('date', to)
    .order('date');

  if (error) {
    throw new AppError('Failed to fetch streak calendar', 500, 'DB_ERROR', error.message);
  }

  return (data ?? []).map((row) => ({
    date: row.date,
    active: row.activity_types.length > 0,
    activity_types: row.activity_types,
  }));
}
