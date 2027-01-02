import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';

const cookieName = 'pitchly_auth';

export async function requireAuth(req, res, next) {
  try {
    if (!config.jwtSecret) return res.status(500).json({ success: false, message: 'Authentication service is unavailable' });
    const token = req.cookies?.[cookieName];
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
    if (user.sessionVersion !== payload.sessionVersion) return res.status(401).json({ success: false, message: 'Session is no longer valid' });

    req.user = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
    next();
  } catch (error) {
    next(error);
  }
}
