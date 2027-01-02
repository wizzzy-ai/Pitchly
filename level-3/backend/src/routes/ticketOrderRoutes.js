import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { quote, create, mine, getOne, cancel, status, organizerList, organizerMatchInventory, organizerTicketSettings } from '../controllers/ticketOrderController.js';
import { downloadOrderPdf } from '../controllers/ticketController.js';

const router = Router();
router.post('/quote', requireAuth, quote);
router.post('/', requireAuth, create);
router.get('/mine', requireAuth, mine);
router.get('/:id/tickets/pdf', requireAuth, downloadOrderPdf);
router.get('/:id/status', requireAuth, status);
router.get('/:id', requireAuth, getOne);
router.patch('/:id/cancel', requireAuth, cancel);

export default router;
