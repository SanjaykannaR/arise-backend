import type { Request, Response, NextFunction } from 'express';
import { getAuth } from '../utils/auth';
import { routeParam } from '../utils/routeParam';
import {
  getJournalEntries,
  getJournalByDate,
  upsertJournalEntry,
  deleteJournalEntry,
} from '../db/queries/journalQueries';
import { recordActivity } from '../services/streakCalculationService';
import { sendSuccess } from '../utils/responseHelpers';

export async function listEntries(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 30;
    const offset = parseInt(req.query.offset as string, 10) || 0;
    const entries = await getJournalEntries(getAuth(req).userId, limit, offset);
    sendSuccess(res, entries);
  } catch (err) {
    next(err);
  }
}

export async function getEntry(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const entry = await getJournalByDate(getAuth(req).userId, routeParam(req.params.date));
    sendSuccess(res, entry);
  } catch (err) {
    next(err);
  }
}

export async function upsertEntry(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getAuth(req).userId;
    const date = routeParam(req.params.date);
    const { content } = req.body;
    const entry = await upsertJournalEntry(userId, date, content);

    if (content.trim()) {
      await recordActivity(userId, date, 'journal');
    }

    sendSuccess(res, entry);
  } catch (err) {
    next(err);
  }
}

export async function removeEntry(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await deleteJournalEntry(getAuth(req).userId, routeParam(req.params.date));
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
}
