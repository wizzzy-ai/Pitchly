import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { config } from './config/env.js';
import { requestLogger } from './middleware/logger.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { getRoot } from './controllers/apiController.js';
import apiRoutes from './routes/apiRoutes.js';
import pitchRoutes from './routes/pitchRoutes.js';
import matchRoutes from './routes/matchRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import ownerBookingRoutes from './routes/ownerBookingRoutes.js';
import scheduleRoutes from './routes/scheduleRoutes.js';
import ticketOrderRoutes from './routes/ticketOrderRoutes.js';
import organizerTicketRoutes from './routes/organizerTicketRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { availability } from './controllers/ticketOrderController.js';
import { requireCsrf } from './middleware/csrfMiddleware.js';

const app = express();

app.use(cors({
  origin(origin, callback) {
    if (!origin || config.frontendOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  credentials: true,
}));
app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => {
  const sanitize = (value) => {
    if (!value || typeof value !== 'object') return value;
    Object.keys(value).forEach((key) => {
      if (key.startsWith('$') || key.includes('.')) delete value[key];
      else sanitize(value[key]);
    });
    return value;
  };
  sanitize(req.body);
  sanitize(req.query);
  next();
});
app.use(requireCsrf);
app.use(requestLogger);

app.get('/', getRoot);
app.use('/api', apiRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/owner', ownerBookingRoutes);
app.use('/api/ticket-orders', ticketOrderRoutes);
app.use('/api/organizer', organizerTicketRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pitches', scheduleRoutes);
app.use('/api/pitches', pitchRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
