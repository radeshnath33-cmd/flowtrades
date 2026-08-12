import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db';
import { User } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError, BadRequestError, ConflictError } from '../utils/errors';
import { userCreateSchema, userUpdateSchema } from '../validators';

export const getUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const users = await db.query<User>(
      `SELECT id, name, email, role, is_active, created_at, updated_at FROM users ORDER BY created_at ASC`
    );

    return res.status(200).json({
      success: true,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = userCreateSchema.parse(req.body);

    const existing = await db.queryOne<User>('SELECT id FROM users WHERE email = $1', [parsed.email]);
    if (existing) {
      throw new ConflictError('A user with this email address already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(parsed.password, salt);
    const newId = uuidv4();

    await db.execute(
      `INSERT INTO users (id, name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [newId, parsed.name, parsed.email, passwordHash, parsed.role, parsed.is_active ? 1 : 0]
    );

    const created = await db.queryOne<User>(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
      [newId]
    );

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: created
    });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const parsed = userUpdateSchema.parse(req.body);

    const existing = await db.queryOne<User>('SELECT id FROM users WHERE id = $1', [id]);
    if (!existing) {
      throw new NotFoundError('User not found');
    }

    const emailCheck = await db.queryOne<User>('SELECT id FROM users WHERE email = $1 AND id != $2', [parsed.email, id]);
    if (emailCheck) {
      throw new ConflictError('Another user with this email address already exists');
    }

    if (parsed.password) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(parsed.password, salt);
      await db.execute(
        `UPDATE users SET name = $1, email = $2, role = $3, is_active = $4, password_hash = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6`,
        [parsed.name, parsed.email, parsed.role, parsed.is_active ? 1 : 0, passwordHash, id]
      );
    } else {
      await db.execute(
        `UPDATE users SET name = $1, email = $2, role = $3, is_active = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5`,
        [parsed.name, parsed.email, parsed.role, parsed.is_active ? 1 : 0, id]
      );
    }

    const updated = await db.queryOne<User>(
      'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};
