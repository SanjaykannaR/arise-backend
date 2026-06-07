import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { errorHandlerMiddleware } from '../middleware/errorHandlerMiddleware';

/** Minimal app for integration tests — no Supabase required */
function createTestApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'arise-backend' });
  });

  app.use(errorHandlerMiddleware);
  return app;
}

describe('API integration', () => {
  const app = createTestApp();

  it('GET /health returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('auth middleware contract', () => {
  it('rejects requests without Bearer token', async () => {
    const { default: authRoutes } = await import('../routes/authRoutes');
    const app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    app.use(errorHandlerMiddleware);

    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
