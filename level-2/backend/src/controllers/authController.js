import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { config } from '../config/env.js';
import { createAuthToken } from '../utils/token.js';
import { setAuthCookie, clearAuthCookie } from '../utils/cookies.js';

const emailPattern = /^\S+@\S+\.\S+$/;

const safeUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const passwordIsStrong = (password) =>
  password.length >= 15 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

export async function register(req, res, next) {
  try {
    if (!config.jwtSecret) return res.status(500).json({ success: false, message: 'Authentication service is unavailable' });
    const { firstName, lastName, email, password, confirmPassword, role, isVerified, isActive } = req.body;
    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !password || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'First name, last name, email and both password fields are required' });
    }
    if (role || isVerified !== undefined || isActive !== undefined) {
      return res.status(400).json({ success: false, message: 'Privileged account fields cannot be supplied during registration' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!emailPattern.test(normalizedEmail)) return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    if (Buffer.byteLength(password, 'utf8') > 72) return res.status(400).json({ success: false, message: 'Password is too long' });
    if (!passwordIsStrong(password)) return res.status(400).json({ success: false, message: 'Password must be at least 15 characters and include uppercase, lowercase, number and symbol characters' });
    if (password !== confirmPassword) return res.status(400).json({ success: false, message: 'Passwords do not match' });

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ success: false, message: 'An account already exists with this email' });

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: req.body.phone,
      passwordHash,
      role: 'USER',
      isVerified: false,
      isActive: true,
      sessionVersion: 0,
    });
    setAuthCookie(res, createAuthToken(user), req);
    res.status(201).json({ success: true, message: 'Account created successfully', data: { user: safeUser(user) } });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    if (!config.jwtSecret) return res.status(500).json({ success: false, message: 'Authentication service is unavailable' });
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    setAuthCookie(res, createAuthToken(user), req);
    res.status(200).json({ success: true, message: 'Login successful', data: { user: safeUser(user) } });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.status(200).json({ success: true, data: { user: req.user } });
}

export async function logout(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      user.sessionVersion += 1;
      await user.save();
    }
    clearAuthCookie(res);
    res.status(200).json({ success: true, message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
}
