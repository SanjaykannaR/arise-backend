import type { NextFunction, Request, Response } from 'express';
import { getSupabaseAdmin } from '../db/supabaseAdmin';
import { AppError } from '../utils/responseHelpers';

export interface AuthenticatedRequest extends Request {
  userId: string;
  accessToken: string;
}

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid authorization header', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      throw new AppError('Invalid or expired token', 401, 'UNAUTHORIZED');
    }

    (req as AuthenticatedRequest).userId = data.user.id;
    (req as AuthenticatedRequest).accessToken = token;
    next();
  } catch (err) {
    next(err);
  }
}
