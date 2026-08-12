import { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db';
import { CustomerFollowup } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { followupSchema } from '../validators';

export const getFollowups = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 15;
    const status = (req.query.status as string) || '';
    const customerId = (req.query.customerId as string) || '';

    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    if (status) {
      params.push(status);
      whereClause += ` AND f.status = $${params.length}`;
    }

    if (customerId) {
      params.push(customerId);
      whereClause += ` AND f.customer_id = $${params.length}`;
    }

    const countSql = `SELECT COUNT(*) as total FROM customer_followups f ${whereClause}`;
    const countResult = await db.queryOne<{ total: number }>(countSql, params);
    const total = countResult ? Number(countResult.total) : 0;

    const dataParams = [...params, limit, offset];
    const dataSql = `
      SELECT f.*, c.name as customer_name, c.business_name as customer_business, u.name as creator_name
      FROM customer_followups f
      JOIN customers c ON f.customer_id = c.id
      JOIN users u ON f.created_by = u.id
      ${whereClause}
      ORDER BY f.followup_date ASC, f.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const followups = await db.query<CustomerFollowup>(dataSql, dataParams);

    return res.status(200).json({
      success: true,
      data: followups,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createFollowup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = followupSchema.parse(req.body);
    if (!req.user) throw new BadRequestError('User context missing');

    const customer = await db.queryOne('SELECT id FROM customers WHERE id = $1', [parsed.customer_id]);
    if (!customer) {
      throw new NotFoundError('Customer not found');
    }

    const newId = uuidv4();
    const sql = `
      INSERT INTO customer_followups (id, customer_id, notes, followup_date, status, contact_mode, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    await db.execute(sql, [
      newId,
      parsed.customer_id,
      parsed.notes,
      parsed.followup_date,
      parsed.status,
      parsed.contact_mode,
      req.user.id
    ]);

    // Automatically update customer's next_followup_date
    await db.execute('UPDATE customers SET next_followup_date = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
      parsed.followup_date,
      parsed.customer_id
    ]);

    const created = await db.queryOne<CustomerFollowup>(
      `SELECT f.*, c.name as customer_name, u.name as creator_name
       FROM customer_followups f
       JOIN customers c ON f.customer_id = c.id
       JOIN users u ON f.created_by = u.id
       WHERE f.id = $1`,
      [newId]
    );

    return res.status(201).json({
      success: true,
      message: 'Follow-up reminder recorded successfully',
      data: created
    });
  } catch (err) {
    next(err);
  }
};

export const updateFollowupStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['PENDING', 'COMPLETED', 'CANCELLED'].includes(status)) {
      throw new BadRequestError('Invalid status value');
    }

    const followup = await db.queryOne('SELECT id FROM customer_followups WHERE id = $1', [id]);
    if (!followup) {
      throw new NotFoundError('Follow-up record not found');
    }

    await db.execute('UPDATE customer_followups SET status = $1 WHERE id = $2', [status, id]);

    return res.status(200).json({
      success: true,
      message: `Follow-up status updated to ${status}`
    });
  } catch (err) {
    next(err);
  }
};
