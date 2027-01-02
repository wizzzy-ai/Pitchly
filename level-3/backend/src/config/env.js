import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5002,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5174',
  frontendOrigins: (process.env.FRONTEND_ORIGINS || 'http://localhost:5174,http://127.0.0.1:5174')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
