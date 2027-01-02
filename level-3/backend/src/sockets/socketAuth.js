import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function authenticateSocket(socket, next) {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.cookie?.match(/jwt=([^;]+)/)?.[1];
    
    if (!token) {
      return next(new Error('Authentication token missing'));
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('+passwordHash');
    
    if (!user || !user.isActive) {
      return next(new Error('Invalid or inactive user'));
    }
    
    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication failed'));
  }
}
