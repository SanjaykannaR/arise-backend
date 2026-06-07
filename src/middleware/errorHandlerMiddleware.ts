import type { NextFunction, Request, Response } from 'express';
import { AppError, sendError } from '../utils/responseHelpers';

export function errorHandlerMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.code, err.details);
    return;
  }

  console.error('[Unhandled error]', err);
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err instanceof Error
        ? err.message
        : 'Internal server error';

  sendError(res, message, 500, 'INTERNAL_ERROR');
}
