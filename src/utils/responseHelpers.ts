import type { Response } from 'express';
import type { ApiErrorResponse, ApiSuccessResponse } from '../types/apiResponses';

export function sendSuccess<T>(res: Response, data: T, status = 200): void {
  const body: ApiSuccessResponse<T> = { success: true, data };
  res.status(status).json(body);
}

export function sendError(
  res: Response,
  message: string,
  status = 400,
  code?: string,
  details?: unknown,
): void {
  const body: ApiErrorResponse = {
    success: false,
    error: { message, code, details },
  };
  res.status(status).json(body);
}

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 400,
    public code?: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
