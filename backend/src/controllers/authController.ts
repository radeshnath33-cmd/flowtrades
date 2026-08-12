import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../config/db';
import { User } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { BadRequestError, UnauthorizedError } from '../utils/errors';
import { loginSchema } from '../validators';

export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await db.queryOne<User>('SELECT * FROM users WHERE email = $1', [parsed.email]);

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (!user.is_active) {
      throw new UnauthorizedError('Account is inactive. Contact Administrator.');
    }

    const isMatch = await bcrypt.compare(parsed.password, user.password_hash || '');
    if (!isMatch) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const secret = process.env.JWT_SECRET || 'flowtrades_super_secret_jwt_key_2026_production_grade';
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    };

    const token = jwt.sign(payload, secret, { expiresIn: '24h' });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: payload
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const user = await db.queryOne<User>('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1', [req.user.id]);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};
