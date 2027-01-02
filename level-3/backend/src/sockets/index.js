import { Server } from 'socket.io';
import { authenticateSocket } from './socketAuth.js';
import { handlePitchEvents } from './pitchEvents.js';
import { handleMatchEvents } from './matchEvents.js';
import { handleNotificationEvents } from './notificationEvents.js';

let io;

export function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_ORIGINS?.split(',') || 'http://localhost:3000',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    
    socket.join(`user:${userId}`);
    
    if (socket.user.role === 'PITCH_OWNER') {
      socket.join(`owner:${userId}`);
    }
    
    if (socket.user.role === 'EVENT_ORGANIZER') {
      socket.join(`organizer:${userId}`);
    }
    
    if (socket.user.role === 'ADMIN') {
      socket.join('admin');
    }

    handlePitchEvents(socket, io);
    handleMatchEvents(socket, io);
    handleNotificationEvents(socket, io);

    socket.on('disconnect', () => {
      console.log(`User ${userId} disconnected`);
    });
  });

  return io;
}

export function getIO() {
  return io;
}
