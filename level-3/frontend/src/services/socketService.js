import { io } from 'socket.io-client';

let socket = null;

export function initializeSocket() {
  if (socket) return socket;
  
  socket = io(import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5002', {
    transports: ['websocket', 'polling'],
    credentials: true,
  });
  
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
