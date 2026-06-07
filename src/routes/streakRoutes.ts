import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getStreakData, getCalendar } from '../controllers/streakController';

const router = Router();

router.use(authMiddleware);

router.get('/', getStreakData);
router.get('/calendar', getCalendar);

export default router;
