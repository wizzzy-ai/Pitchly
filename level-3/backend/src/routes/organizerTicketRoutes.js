import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { organizerList, organizerGetOrder, organizerMatchInventory, organizerTicketSettings } from '../controllers/ticketOrderController.js';
import { attendance } from '../controllers/ticketController.js';

const router = Router();
router.use(requireAuth);
router.use((req, res, next) => {
  if (!['EVENT_ORGANIZER', 'ADMIN'].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Organizer permission required' });
  }
  next();
});
router.get('/ticket-orders', organizerList);
router.get('/matches/:id/attendance', attendance);
router.get('/matches/:id/inventory', organizerMatchInventory);
router.patch('/matches/:id/ticket-settings', organizerTicketSettings);
router.get('/ticket-orders/:id', organizerGetOrder);

export default router;
