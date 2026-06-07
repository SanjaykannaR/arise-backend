import { getSupabaseAdmin } from '../db/supabaseAdmin';
import type { ActivityType, StreakMilestone } from '../types/database';
import { getYesterday, jsWeekdayFromDate } from '../utils/dateHelpers';
import { AppError } from '../utils/responseHelpers';

const MILESTONE_DAYS = [7, 30, 100];

export async function recordActivity(
  userId: string,
  date: string,
  activityType: ActivityType,
): Promise<void> {
  const supabase = getSupabaseAdmin();

  // Upsert streak event for the day
  const { data: existingEvent } = await supabase
    .from('streak_events')
    .select('activity_types')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  const currentTypes: ActivityType[] = existingEvent?.activity_types ?? [];
  if (!currentTypes.includes(activityType)) {
    currentTypes.push(activityType);
  }

  await supabase.from('streak_events').upsert(
    { user_id: userId, date, activity_types: currentTypes },
    { onConflict: 'user_id,date' },
  );

  await recalculateStreak(userId, date);
}

export async function recalculateStreak(userId: string, activeDate: string): Promise<void> {
  const supabase = getSupabaseAdmin();

  const { data: streak } = await supabase
    .from('streaks')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  const { data: profile } = await supabase
    .from('profiles')
    .select('timezone')
    .eq('id', userId)
    .single();

  const timezone = profile?.timezone ?? 'UTC';

  const isActive = await isDayActive(userId, activeDate, timezone);
  if (!isActive) return;

  let currentStreak = 1;
  let longestStreak = streak?.longest_streak ?? 0;
  let milestones: StreakMilestone[] = streak?.milestones ?? [];

  if (streak?.last_active_date) {
    const yesterday = getYesterday(activeDate);
    if (streak.last_active_date === yesterday) {
      currentStreak = (streak.current_streak ?? 0) + 1;
    } else if (streak.last_active_date === activeDate) {
      currentStreak = streak.current_streak ?? 1;
    } else {
      currentStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  for (const days of MILESTONE_DAYS) {
    if (currentStreak >= days && !milestones.some((m) => m.days === days)) {
      milestones = [...milestones, { days, earned_at: activeDate }];
    }
  }

  await supabase.from('streaks').upsert(
    {
      user_id: userId,
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_active_date: activeDate,
      milestones,
    },
    { onConflict: 'user_id' },
  );
}

/** Active day = meal logged OR workout completed OR (rest day + journal entry) */
async function isDayActive(userId: string, date: string, timezone: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();

  const { count: mealCount } = await supabase
    .from('meals')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('date', date);

  if (mealCount && mealCount > 0) return true;

  const { count: workoutCount } = await supabase
    .from('workout_logs')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('date', date)
    .eq('completed', true);

  if (workoutCount && workoutCount > 0) return true;

  // Rest day + journal
  const dayOfWeek = jsWeekdayFromDate(date, timezone);
  const { data: plan } = await supabase
    .from('workout_plans')
    .select('is_rest_day')
    .eq('user_id', userId)
    .eq('day_of_week', dayOfWeek)
    .maybeSingle();

  if (plan?.is_rest_day) {
    const { count: journalCount } = await supabase
      .from('journal_entries')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('date', date)
      .not('content', 'eq', '');

    if (journalCount && journalCount > 0) return true;
  }

  return false;
}

export async function checkAndResetStaleStreaks(userId: string, today: string): Promise<void> {
  const supabase = getSupabaseAdmin();

  const { data: streak } = await supabase
    .from('streaks')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (!streak?.last_active_date) return;

  const yesterday = getYesterday(today);
  if (streak.last_active_date < yesterday) {
    await supabase
      .from('streaks')
      .update({ current_streak: 0 })
      .eq('user_id', userId);
  }
}

export async function getMealEstimationUsage(userId: string, date: string): Promise<number> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('meal_estimation_usage')
    .select('count')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  return data?.count ?? 0;
}

export async function incrementMealEstimationUsage(userId: string, date: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const current = await getMealEstimationUsage(userId, date);
  const limit = Number(process.env.MEAL_IMAGE_ESTIMATIONS_PER_DAY ?? 10);

  if (current >= limit) {
    throw new AppError(
      `Daily image estimation limit reached (${limit}/day)`,
      429,
      'ESTIMATION_LIMIT',
    );
  }

  await supabase.from('meal_estimation_usage').upsert(
    { user_id: userId, date, count: current + 1 },
    { onConflict: 'user_id,date' },
  );
}
