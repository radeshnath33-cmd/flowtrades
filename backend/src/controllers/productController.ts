import { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db';
import { Product } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError, BadRequestError, ConflictError } from '../utils/errors';
import { productSchema } from '../validators';

export const getProducts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const lowStockOnly = req.query.lowStock === 'true';

    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (name LIKE $${params.length} OR sku LIKE $${params.length} OR location LIKE $${params.length})`;
    }

    if (category) {
      params.push(category);
      whereClause += ` AND category = $${params.length}`;
    }

    if (lowStockOnly) {
      whereClause += ` AND current_stock <= min_stock_alert`;
    }

    const countSql = `SELECT COUNT(*) as total FROM products ${whereClause}`;
    const countResult = await db.queryOne<{ total: number }>(countSql, params);
    const total = countResult ? Number(countResult.total) : 0;

    const dataParams = [...params, limit, offset];
    const dataSql = `
      SELECT * FROM products 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const products = await db.query<Product>(dataSql, dataParams);

    return res.status(200).json({
      success: true,
      data: products,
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

export const getProductById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const product = await db.queryOne<Product>('SELECT * FROM products WHERE id = $1', [id]);

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const movements = await db.query(
      `SELECT m.*, u.name as creator_name 
       FROM stock_movements m
       LEFT JOIN users u ON m.created_by = u.id
       WHERE m.product_id = $1
       ORDER BY m.created_at DESC
       LIMIT 20`,
      [id]
    );

    return res.status(200).json({
      success: true,
      data: {
        ...product,
        is_low_stock: product.current_stock <= product.min_stock_alert,
        movements
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = productSchema.parse(req.body);

    const existingSku = await db.queryOne<Product>('SELECT id FROM products WHERE sku = $1', [parsed.sku]);
    if (existingSku) {
      throw new ConflictError(`Product SKU '${parsed.sku}' already exists.`);
    }

    const newId = uuidv4();
    const sql = `
      INSERT INTO products (id, name, sku, category, unit_price, current_stock, min_stock_alert, location)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;

    await db.execute(sql, [
      newId,
      parsed.name,
      parsed.sku,
      parsed.category,
      parsed.unit_price,
      parsed.current_stock,
      parsed.min_stock_alert,
      parsed.location
    ]);

    // Initial stock movement record if stock > 0
    if (parsed.current_stock > 0 && req.user) {
      await db.execute(
        `INSERT INTO stock_movements (id, product_id, quantity, movement_type, reason, created_by)
         VALUES ($1, $2, $3, 'IN', 'Initial Stock Addition', $4)`,
        [uuidv4(), newId, parsed.current_stock, req.user.id]
      );
    }

    const created = await db.queryOne<Product>('SELECT * FROM products WHERE id = $1', [newId]);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: created
    });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const parsed = productSchema.parse(req.body);

    const existing = await db.queryOne<Product>('SELECT id FROM products WHERE id = $1', [id]);
    if (!existing) {
      throw new NotFoundError('Product not found');
    }

    const skuCheck = await db.queryOne<Product>('SELECT id FROM products WHERE sku = $1 AND id != $2', [parsed.sku, id]);
    if (skuCheck) {
      throw new ConflictError(`Another product with SKU '${parsed.sku}' already exists.`);
    }

    const sql = `
      UPDATE products 
      SET name = $1, sku = $2, category = $3, unit_price = $4, current_stock = $5, min_stock_alert = $6, location = $7, updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
    `;

    await db.execute(sql, [
      parsed.name,
      parsed.sku,
      parsed.category,
      parsed.unit_price,
      parsed.current_stock,
      parsed.min_stock_alert,
      parsed.location,
      id
    ]);

    const updated = await db.queryOne<Product>('SELECT * FROM products WHERE id = $1', [id]);

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};
