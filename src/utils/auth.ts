import type { Request } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware';

export function getAuth(req: Request): AuthenticatedRequest {
  return req as AuthenticatedRequest;
}
