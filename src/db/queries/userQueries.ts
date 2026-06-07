import { getSupabaseAdmin } from '../supabaseAdmin';
import type { Profile } from '../../types/database';
import { AppError } from '../../utils/responseHelpers';

export async function getProfileById(userId: string): Promise<Profile | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new AppError('Failed to fetch profile', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function upsertProfile(
  userId: string,
  email: string | undefined,
  profile: Omit<Profile, 'id' | 'created_at' | 'updated_at' | 'email'> & { email?: string },
): Promise<Profile> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: userId,
        email: email ?? profile.email,
        ...profile,
        onboarding_completed: true,
      },
      { onConflict: 'id' },
    )
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to save profile', 500, 'DB_ERROR', error.message);
  }

  // Initialize streak row
  await supabase.from('streaks').upsert(
    { user_id: userId, current_streak: 0, longest_streak: 0, milestones: [] },
    { onConflict: 'user_id' },
  );

  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Profile>,
): Promise<Profile> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to update profile', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function getUserEmail(userId: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.auth.admin.getUserById(userId);
  return data.user?.email ?? null;
}
