import mongoose from 'mongoose';
import { User } from '../models/User.js';

const VALID_ROLES = new Set(['trade', 'admin']);

export async function listUsers(_req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(100);
    const items = users.map((user) => user.toJSON());

    const summary = {
      total: items.length,
      trade: items.filter((item) => item.role === 'trade').length,
      admin: items.filter((item) => item.role === 'admin').length,
      active: items.filter((item) => item.isActive).length,
    };

    return res.json({ users: items, summary });
  } catch (error) {
    return next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id.' });
    }

    const { role, isActive } = req.body ?? {};
    const updates = {};

    if (role !== undefined) {
      if (typeof role !== 'string' || !VALID_ROLES.has(role)) {
        return res.status(400).json({ message: 'Role must be either trade or admin.' });
      }
      updates.role = role;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ message: 'isActive must be true or false.' });
      }
      updates.isActive = isActive;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid account changes were provided.' });
    }

    if (String(req.user._id) === id) {
      if (updates.isActive === false) {
        return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
      }
      if (updates.role && updates.role !== 'admin') {
        return res.status(400).json({ message: 'You cannot remove your own admin role.' });
      }
    }

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: 'Account not found.' });
    }

    Object.assign(target, updates);
    await target.save();

    return res.json({ user: target.toJSON() });
  } catch (error) {
    return next(error);
  }
}
