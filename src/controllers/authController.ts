import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { getSupabaseAdmin } from '../db/supabaseAdmin';
import { sendSuccess } from '../utils/responseHelpers';

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { userId } = getAuth(req);
    const supabase = getSupabaseAdmin();
    const { data } = await supabase.auth.admin.getUserById(userId);

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    sendSuccess(res, {
      user: {
        id: data.user?.id,
        email: data.user?.email,
        created_at: data.user?.created_at,
      },
      profile,
      onboarding_completed: profile?.onboarding_completed ?? false,
    });
  } catch (err) {
    next(err);
  }
}
