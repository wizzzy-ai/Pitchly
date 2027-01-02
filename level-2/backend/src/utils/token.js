import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function createAuthToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, sessionVersion: user.sessionVersion },
    config.jwtSecret,
    { algorithm: 'HS256', expiresIn: config.jwtExpiresIn },
  );
}
