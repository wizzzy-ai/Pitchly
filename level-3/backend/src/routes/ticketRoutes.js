import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { mine, getOne, downloadOnePdf, downloadOrderPdf, verify, checkIn, attendance } from '../controllers/ticketController.js';

const router = Router();
router.use(requireAuth);
router.get('/mine', mine);
router.post('/verify', verify);
router.post('/check-in', checkIn);
router.get('/organizer/matches/:id/attendance', attendance);
router.get('/:id/pdf', downloadOnePdf);
router.get('/:id', getOne);
export default router;
