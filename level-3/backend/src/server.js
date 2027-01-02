import app from './app.js';
import { config } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { expireOverdueOrders } from './services/ticketOrderService.js';
import { expirePendingBookingHolds } from './services/bookingService.js';
import { initializeSocket } from './sockets/index.js';

const PORT = config.port;

connectDatabase().then(() => {
  expireOverdueOrders().catch(() => {});
  expirePendingBookingHolds().catch(() => {});
  setInterval(() => expireOverdueOrders().catch(() => {}), 30 * 1000);
  setInterval(() => expirePendingBookingHolds().catch(() => {}), 30 * 1000);
  
  const server = app.listen(PORT, () => {
    console.log(`Pitchly API server running on http://localhost:${PORT}`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
  
  initializeSocket(server);
}).catch((error) => {
  console.error('MongoDB unavailable; public server will start with database-dependent routes disabled:', error.message);
  const server = app.listen(PORT, () => {
    console.log(`Pitchly API server running at http://localhost:${PORT}`);
  });
  initializeSocket(server);
});
