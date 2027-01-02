import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  getQuote, create, mine, getMineById, cancelMine,
  ownerList, ownerGet, ownerCancel, ownerTransition,
} from '../controllers/bookingController.js';

const router = Router();
router.post('/quote', requireAuth, getQuote);
router.post('/', requireAuth, create);
router.get('/mine', requireAuth, mine);
router.get('/:id', requireAuth, getMineById);
router.patch('/:id/cancel', requireAuth, cancelMine);

export default router;
