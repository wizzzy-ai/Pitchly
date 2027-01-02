import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { ownerList, ownerGet, ownerCancel, ownerTransition } from '../controllers/bookingController.js';

const router = Router();
router.use(requireAuth);
router.get('/bookings', ownerList);
router.get('/bookings/:id', ownerGet);
router.patch('/bookings/:id/cancel', ownerCancel);
router.patch('/bookings/:id/complete', (req, res, next) => { req.transition = 'COMPLETED'; next(); }, ownerTransition);
router.patch('/bookings/:id/no-show', (req, res, next) => { req.transition = 'NO_SHOW'; next(); }, ownerTransition);
export default router;
