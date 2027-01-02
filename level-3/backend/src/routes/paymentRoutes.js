import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { initiate, simulate, mine, getOne, receipt, receiptPdf } from '../controllers/paymentController.js';

const router = Router();
router.use(requireAuth);
router.post('/initiate', initiate);
router.post('/:id/simulate', simulate);
router.get('/mine', mine);
router.get('/:id/receipt/pdf', requireAuth, receiptPdf);
router.get('/:id/receipt', receipt);
router.get('/:id', getOne);
export default router;
