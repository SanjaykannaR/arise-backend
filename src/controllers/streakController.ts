import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { getStreak, getStreakCalendar } from '../db/queries/streakQueries';
import { getProfileById } from '../db/queries/userQueries';
import { checkAndResetStaleStreaks } from '../services/streakCalculationService';
import { getTodayInTimezone, getMonthRange } from '../utils/dateHelpers';
import { sendSuccess } from '../utils/responseHelpers';

export async function getStreakData(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';
    const today = getTodayInTimezone(timezone);

    await checkAndResetStaleStreaks(userId, today);
    const streak = await getStreak(userId);

    sendSuccess(res, streak ?? {
      current_streak: 0,
      longest_streak: 0,
      last_active_date: null,
      milestones: [],
    });
  } catch (err) {
    next(err);
  }
}

export async function getCalendar(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const profile = await getProfileById(userId);
    const timezone = profile?.timezone ?? 'UTC';

    let from = req.query.from as string | undefined;
    let to = req.query.to as string | undefined;

    if (!from || !to) {
      const year = parseInt(req.query.year as string, 10) || new Date().getFullYear();
      const month = parseInt(req.query.month as string, 10) || new Date().getMonth() + 1;
      const range = getMonthRange(year, month, timezone);
      from = range.from;
      to = range.to;
    }

    const calendar = await getStreakCalendar(userId, from, to);
    sendSuccess(res, { from, to, days: calendar });
  } catch (err) {
    next(err);
  }
}
