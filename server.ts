import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { globalRateLimiter } from './src/middleware/rateLimitMiddleware';
import { errorHandlerMiddleware } from './src/middleware/errorHandlerMiddleware';

import authRoutes from './src/routes/authRoutes';
import onboardingRoutes from './src/routes/onboardingRoutes';
import userRoutes from './src/routes/userRoutes';
import workoutRoutes from './src/routes/workoutRoutes';
import dietRoutes from './src/routes/dietRoutes';
import mealEstimationRoutes from './src/routes/mealEstimationRoutes';
import streakRoutes from './src/routes/streakRoutes';
import journalRoutes from './src/routes/journalRoutes';

const app = express();
const PORT = process.env.PORT ?? 3001;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

app.use(cors({
  origin: frontendUrl, // <--- This allows your frontend to talk to your backend
  credentials: true
}));

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(globalRateLimiter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'arise-backend', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/user', userRoutes);
app.use('/api/workout', workoutRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/meal', mealEstimationRoutes);
app.use('/api/streak', streakRoutes);
app.use('/api/journal', journalRoutes);

app.use(errorHandlerMiddleware);

app.listen(PORT, () => {
  console.log(`Arise backend running on http://localhost:${PORT}`);
});

export default app;
