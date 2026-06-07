import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/responseHelpers';

type ValidationTarget = 'body' | 'query' | 'params';

export function validateRequest(schema: ZodSchema, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      next(
        new AppError('Validation failed', 422, 'VALIDATION_ERROR', result.error.flatten()),
      );
      return;
    }
    req[target] = result.data;
    next();
  };
}
