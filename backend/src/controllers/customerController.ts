import { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db';
import { Customer, CustomerFollowup } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { customerSchema } from '../validators';

export const getCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const status = (req.query.status as string) || '';
    const type = (req.query.type as string) || '';

    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (name LIKE $${params.length} OR email LIKE $${params.length} OR mobile LIKE $${params.length} OR business_name LIKE $${params.length})`;
    }

    if (status) {
      params.push(status);
      whereClause += ` AND status = $${params.length}`;
    }

    if (type) {
      params.push(type);
      whereClause += ` AND customer_type = $${params.length}`;
    }

    const countSql = `SELECT COUNT(*) as total FROM customers ${whereClause}`;
    const countResult = await db.queryOne<{ total: number }>(countSql, params);
    const total = countResult ? Number(countResult.total) : 0;

    const dataParams = [...params, limit, offset];
    const dataSql = `
      SELECT * FROM customers 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const customers = await db.query<Customer>(dataSql, dataParams);

    return res.status(200).json({
      success: true,
      data: customers,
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

export const getCustomerById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await db.queryOne<Customer>('SELECT * FROM customers WHERE id = $1', [id]);

    if (!customer) {
      throw new NotFoundError('Customer not found');
    }

    // Fetch customer follow-up history
    const followups = await db.query<CustomerFollowup>(
      `SELECT f.*, u.name as creator_name 
       FROM customer_followups f
       LEFT JOIN users u ON f.created_by = u.id
       WHERE f.customer_id = $1
       ORDER BY f.followup_date DESC, f.created_at DESC`,
      [id]
    );

    // Fetch customer challan history
    const challans = await db.query(
      `SELECT id, challan_number, total_quantity, total_amount, status, created_at
       FROM sales_challans
       WHERE customer_id = $1
       ORDER BY created_at DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      data: {
        ...customer,
        followups,
        challans
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = customerSchema.parse(req.body);

    const existing = await db.queryOne<Customer>('SELECT id FROM customers WHERE email = $1', [parsed.email]);
    if (existing) {
      throw new BadRequestError('A customer with this email address already exists');
    }

    const newId = uuidv4();
    const sql = `
      INSERT INTO customers (id, name, mobile, email, business_name, gst_number, customer_type, address, status, next_followup_date, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `;

    await db.execute(sql, [
      newId,
      parsed.name,
      parsed.mobile,
      parsed.email,
      parsed.business_name,
      parsed.gst_number || null,
      parsed.customer_type,
      parsed.address,
      parsed.status,
      parsed.next_followup_date || null,
      parsed.notes || null
    ]);

    const created = await db.queryOne<Customer>('SELECT * FROM customers WHERE id = $1', [newId]);

    return res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: created
    });
  } catch (err) {
    next(err);
  }
};

export const updateCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const parsed = customerSchema.parse(req.body);

    const existing = await db.queryOne<Customer>('SELECT id FROM customers WHERE id = $1', [id]);
    if (!existing) {
      throw new NotFoundError('Customer not found');
    }

    const emailCheck = await db.queryOne<Customer>('SELECT id FROM customers WHERE email = $1 AND id != $2', [parsed.email, id]);
    if (emailCheck) {
      throw new BadRequestError('Another customer with this email address already exists');
    }

    const sql = `
      UPDATE customers 
      SET name = $1, mobile = $2, email = $3, business_name = $4, gst_number = $5, customer_type = $6, address = $7, status = $8, next_followup_date = $9, notes = $10, updated_at = CURRENT_TIMESTAMP
      WHERE id = $11
    `;

    await db.execute(sql, [
      parsed.name,
      parsed.mobile,
      parsed.email,
      parsed.business_name,
      parsed.gst_number || null,
      parsed.customer_type,
      parsed.address,
      parsed.status,
      parsed.next_followup_date || null,
      parsed.notes || null,
      id
    ]);

    const updated = await db.queryOne<Customer>('SELECT * FROM customers WHERE id = $1', [id]);

    return res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCustomer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const existing = await db.queryOne<Customer>('SELECT id FROM customers WHERE id = $1', [id]);
    if (!existing) {
      throw new NotFoundError('Customer not found');
    }

    await db.execute('DELETE FROM customers WHERE id = $1', [id]);

    return res.status(200).json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};
