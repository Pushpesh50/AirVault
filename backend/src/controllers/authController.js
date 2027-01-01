import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: user.id,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

function authResponse(user) {
  return { token: createToken(user), user: user.toJSON() };
}

export function normalizeAbn(rawAbn) {
  if (rawAbn === undefined || rawAbn === null || rawAbn === '') {
    return { valid: true, value: '' };
  }
  if (typeof rawAbn !== 'string') {
    return { valid: false, message: 'ABN must be a string.' };
  }
  const trimmed = rawAbn.trim();
  if (!trimmed) return { valid: true, value: '' };
  const digits = trimmed.replace(/\s+/g, '');
  if (!/^\d{11}$/.test(digits)) {
    return { valid: false, message: 'ABN must be an 11-digit number.' };
  }
  return { valid: true, value: digits };
}

export async function register(req, res, next) {
  try {
    const body = req.body ?? {};
    const { name, email, password, companyName = '', abn = '' } = body;

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({ message: 'Full name must be between 2 and 100 characters.' });
    }
    if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
    }
    if (typeof companyName !== 'string' || companyName.trim().length > 160) {
      return res.status(400).json({ message: 'Company name must be 160 characters or fewer.' });
    }

    const abnResult = normalizeAbn(abn);
    if (!abnResult.valid) {
      return res.status(400).json({ message: abnResult.message });
    }

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Public registration always creates a trade account; admin roles are provisioned out of band.
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      companyName: companyName.trim(),
      abn: abnResult.value,
      role: 'trade',
    });

    return res.status(201).json(authResponse(user));
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const body = req.body ?? {};
    const { email, password } = body;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !user.isActive || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    return res.json(authResponse(user));
  } catch (error) {
    return next(error);
  }
}

export function currentUser(req, res) {
  return res.json({ user: req.user.toJSON() });
}

export async function updateCurrentUser(req, res, next) {
  try {
    const body = req.body ?? {};
    const updates = {};

    if (body.name !== undefined) {
      if (typeof body.name !== 'string') {
        return res.status(400).json({ message: 'Full name must be text.' });
      }
      const trimmedName = body.name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 100) {
        return res.status(400).json({ message: 'Full name must be between 2 and 100 characters.' });
      }
      updates.name = trimmedName;
    }

    if (body.companyName !== undefined) {
      if (typeof body.companyName !== 'string' || body.companyName.trim().length > 160) {
        return res.status(400).json({ message: 'Company name must be 160 characters or fewer.' });
      }
      updates.companyName = body.companyName.trim();
    }

    if (body.abn !== undefined) {
      const abnResult = normalizeAbn(body.abn);
      if (!abnResult.valid) {
        return res.status(400).json({ message: abnResult.message });
      }
      updates.abn = abnResult.value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Provide at least one profile field to update.' });
    }

    Object.assign(req.user, updates);
    await req.user.save();

    return res.json({ user: req.user.toJSON() });
  } catch (error) {
    return next(error);
  }
}
