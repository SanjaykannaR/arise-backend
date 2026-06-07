import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/requestValidatorMiddleware';
import { upsertJournalSchema } from '../types/apiRequests';
import {
  listEntries,
  getEntry,
  upsertEntry,
  removeEntry,
} from '../controllers/journalController';

const router = Router();

router.use(authMiddleware);

router.get('/', listEntries);
router.get('/:date', getEntry);
router.put('/:date', validateRequest(upsertJournalSchema), upsertEntry);
router.delete('/:date', removeEntry);

export default router;
