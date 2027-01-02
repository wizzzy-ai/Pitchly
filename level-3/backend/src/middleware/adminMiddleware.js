import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';

export async function requireAdmin(req, res, next) {
  try {
    if (!config.jwtSecret) return res.status(500).json({ success: false, message: 'Authentication service unavailable' });
    
    const token = req.cookies?.pitchly_auth;
    if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });

    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired session' });
    }

    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ success: false, message: 'Invalid session' });
    if (!user.isActive) return res.status(401).json({ success: false, message: 'Account is inactive' });
    if (user.role !== 'ADMIN') return res.status(403).json({ success: false, message: 'Administrator access required' });

    req.user = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (error) {
    next(error);
  }
}
