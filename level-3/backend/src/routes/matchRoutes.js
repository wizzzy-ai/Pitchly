import { Router } from 'express';
import {
  listMatches,
  getMatch,
  createMatch,
  updateMatch,
  deleteMatch,
} from '../controllers/matchController.js';
import { validateBody, validateQuery } from '../middleware/validateRequest.js';
import {
  validateCreateMatch,
  validateUpdateMatch,
} from '../validators/matchValidator.js';
import { validateMatchQuery } from '../validators/queryValidator.js';
import { availability } from '../controllers/ticketOrderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', validateQuery(validateMatchQuery), listMatches);
router.get('/:id/ticket-availability', availability);
router.get('/:id', getMatch);
router.post('/', requireAuth, validateBody(validateCreateMatch), createMatch);
router.patch('/:id', requireAuth, validateBody(validateUpdateMatch), updateMatch);
router.delete('/:id', requireAuth, deleteMatch);

export default router;
