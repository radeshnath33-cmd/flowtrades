import { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db, withTransaction } from '../config/db';
import { SalesChallan, SalesChallanItem, Product, Customer } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { createChallanSchema } from '../validators';

async function generateNextChallanNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `SC-${year}-`;
  
  const lastChallan = await db.queryOne<{ challan_number: string }>(
    `SELECT challan_number FROM sales_challans WHERE challan_number LIKE $1 ORDER BY challan_number DESC LIMIT 1`,
    [`${prefix}%`]
  );

  let nextSeq = 1;
  if (lastChallan && lastChallan.challan_number) {
    const parts = lastChallan.challan_number.split('-');
    if (parts.length === 3) {
      const parsedSeq = parseInt(parts[2], 10);
      if (!isNaN(parsedSeq)) {
        nextSeq = parsedSeq + 1;
      }
    }
  }

  const formattedSeq = String(nextSeq).padStart(5, '0');
  return `${prefix}${formattedSeq}`;
}

export const getChallans = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const status = (req.query.status as string) || '';
    const customerId = (req.query.customerId as string) || '';

    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (c.challan_number LIKE $${params.length} OR cust.name LIKE $${params.length} OR cust.business_name LIKE $${params.length})`;
    }

    if (status) {
      params.push(status);
      whereClause += ` AND c.status = $${params.length}`;
    }

    if (customerId) {
      params.push(customerId);
      whereClause += ` AND c.customer_id = $${params.length}`;
    }

    const countSql = `
      SELECT COUNT(*) as total 
      FROM sales_challans c
      JOIN customers cust ON c.customer_id = cust.id
      ${whereClause}
    `;
    const countResult = await db.queryOne<{ total: number }>(countSql, params);
    const total = countResult ? Number(countResult.total) : 0;

    const dataParams = [...params, limit, offset];
    const dataSql = `
      SELECT c.*, cust.name as customer_name, cust.business_name as customer_business, u.name as creator_name
      FROM sales_challans c
      JOIN customers cust ON c.customer_id = cust.id
      JOIN users u ON c.created_by = u.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const challans = await db.query<SalesChallan>(dataSql, dataParams);

    return res.status(200).json({
      success: true,
      data: challans,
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

export const getChallanById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const challan = await db.queryOne<SalesChallan>(
      `SELECT c.*, cust.name as customer_name, cust.business_name as customer_business, cust.mobile as customer_mobile, cust.email as customer_email, cust.address as customer_address, cust.gst_number as customer_gst, u.name as creator_name
       FROM sales_challans c
       JOIN customers cust ON c.customer_id = cust.id
       JOIN users u ON c.created_by = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (!challan) {
      throw new NotFoundError('Sales Challan not found');
    }

    const items = await db.query<SalesChallanItem>(
      `SELECT i.*, p.current_stock as live_current_stock 
       FROM sales_challan_items i
       LEFT JOIN products p ON i.product_id = p.id
       WHERE i.challan_id = $1`,
      [id]
    );

    return res.status(200).json({
      success: true,
      data: {
        ...challan,
        items
      }
    });
  } catch (err) {
    next(err);
  }
};

export const createChallan = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = createChallanSchema.parse(req.body);
    if (!req.user) throw new BadRequestError('User context missing');

    const customer = await db.queryOne<Customer>('SELECT id FROM customers WHERE id = $1', [parsed.customer_id]);
    if (!customer) {
      throw new NotFoundError('Selected customer not found');
    }

    // Process & build items with snapshots
    let totalQty = 0;
    let totalAmt = 0;
    const processedItems: Array<{
      product_id: string;
      product_name_snapshot: string;
      sku_snapshot: string;
      unit_price_snapshot: number;
      quantity: number;
      line_total: number;
    }> = [];

    for (const itemInput of parsed.items) {
      const product = await db.queryOne<Product>('SELECT * FROM products WHERE id = $1', [itemInput.product_id]);
      if (!product) {
        throw new NotFoundError(`Product with ID '${itemInput.product_id}' not found`);
      }

      const lineTotal = Number(product.unit_price) * itemInput.quantity;
      totalQty += itemInput.quantity;
      totalAmt += lineTotal;

      processedItems.push({
        product_id: product.id,
        product_name_snapshot: product.name,
        sku_snapshot: product.sku,
        unit_price_snapshot: Number(product.unit_price),
        quantity: itemInput.quantity,
        line_total: lineTotal
      });
    }

    const challanId = uuidv4();
    const challanNumber = await generateNextChallanNumber();

    await withTransaction(async (txDb) => {
      await txDb.execute(
        `INSERT INTO sales_challans (id, challan_number, customer_id, total_quantity, total_amount, status, created_by)
         VALUES ($1, $2, $3, $4, $5, 'DRAFT', $6)`,
        [challanId, challanNumber, parsed.customer_id, totalQty, totalAmt, req.user!.id]
      );

      for (const item of processedItems) {
        await txDb.execute(
          `INSERT INTO sales_challan_items (id, challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity, line_total)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            uuidv4(),
            challanId,
            item.product_id,
            item.product_name_snapshot,
            item.sku_snapshot,
            item.unit_price_snapshot,
            item.quantity,
            item.line_total
          ]
        );
      }
    });

    const createdChallan = await db.queryOne<SalesChallan>('SELECT * FROM sales_challans WHERE id = $1', [challanId]);

    return res.status(201).json({
      success: true,
      message: `Draft Sales Challan ${challanNumber} created successfully. Stock has not been deducted.`,
      data: createdChallan
    });
  } catch (err) {
    next(err);
  }
};

export const confirmChallan = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!req.user) throw new BadRequestError('User authentication required');

    const result = await withTransaction(async (txDb) => {
      // 1. Fetch & lock challan
      const challan = await txDb.queryOne<SalesChallan>('SELECT * FROM sales_challans WHERE id = $1', [id]);
      if (!challan) {
        throw new NotFoundError('Sales Challan not found');
      }

      if (challan.status !== 'DRAFT') {
        throw new BadRequestError(`Cannot confirm challan ${challan.challan_number}. Current status is '${challan.status}'. Only DRAFT challans can be confirmed.`);
      }

      // 2. Fetch all challan items
      const items = await txDb.query<SalesChallanItem>('SELECT * FROM sales_challan_items WHERE challan_id = $1', [id]);
      if (items.length === 0) {
        throw new BadRequestError('Challan has no product items to process.');
      }

      // 3. CRITICAL STOCK AVAILABILITY CHECK FOR ALL ITEMS
      const stockErrors: string[] = [];
      const productStockMap: Map<string, Product> = new Map();

      for (const item of items) {
        const product = await txDb.queryOne<Product>('SELECT * FROM products WHERE id = $1', [item.product_id]);
        if (!product) {
          stockErrors.push(`Product '${item.product_name_snapshot}' (SKU: ${item.sku_snapshot}) no longer exists in catalog.`);
          continue;
        }

        productStockMap.set(item.product_id, product);

        if (product.current_stock < item.quantity) {
          stockErrors.push(
            `Insufficient stock for '${product.name}' (SKU: ${product.sku}). Available: ${product.current_stock}, Requested: ${item.quantity}.`
          );
        }
      }

      if (stockErrors.length > 0) {
        throw new BadRequestError(`Challan Confirmation Rejected due to Stock Shortage: ${stockErrors.join(' | ')}`);
      }

      // 4. ATOMIC STOCK DEDUCTION & AUDIT LOGGING
      for (const item of items) {
        const product = productStockMap.get(item.product_id)!;
        const newStock = product.current_stock - item.quantity;

        // Update product stock
        await txDb.execute('UPDATE products SET current_stock = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
          newStock,
          item.product_id
        ]);

        // Insert stock movement record
        const movementId = uuidv4();
        await txDb.execute(
          `INSERT INTO stock_movements (id, product_id, quantity, movement_type, reason, reference_id, created_by)
           VALUES ($1, $2, $3, 'OUT', $4, $5, $6)`,
          [
            movementId,
            item.product_id,
            item.quantity,
            `Challan Confirmation (${challan.challan_number})`,
            challan.id,
            req.user!.id
          ]
        );
      }

      // 5. UPDATE CHALLAN STATUS TO CONFIRMED
      await txDb.execute(
        `UPDATE sales_challans SET status = 'CONFIRMED', confirmed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [id]
      );

      return {
        challan_id: challan.id,
        challan_number: challan.challan_number,
        status: 'CONFIRMED',
        itemsCount: items.length,
        totalQuantity: challan.total_quantity
      };
    });

    return res.status(200).json({
      success: true,
      message: `Sales Challan ${result.challan_number} confirmed successfully. Stock has been deducted and movement logged.`,
      data: result
    });
  } catch (err) {
    next(err);
  }
};

export const cancelChallan = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!req.user) throw new BadRequestError('User context missing');

    const result = await withTransaction(async (txDb) => {
      const challan = await txDb.queryOne<SalesChallan>('SELECT * FROM sales_challans WHERE id = $1', [id]);
      if (!challan) {
        throw new NotFoundError('Sales Challan not found');
      }

      if (challan.status === 'CANCELLED') {
        throw new BadRequestError(`Challan ${challan.challan_number} is already cancelled.`);
      }

      // If challan was CONFIRMED, restock all items
      if (challan.status === 'CONFIRMED') {
        const items = await txDb.query<SalesChallanItem>('SELECT * FROM sales_challan_items WHERE challan_id = $1', [id]);

        for (const item of items) {
          const product = await txDb.queryOne<Product>('SELECT * FROM products WHERE id = $1', [item.product_id]);
          if (product) {
            const restoredStock = product.current_stock + item.quantity;
            await txDb.execute('UPDATE products SET current_stock = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
              restoredStock,
              item.product_id
            ]);

            // Add IN movement for restock
            await txDb.execute(
              `INSERT INTO stock_movements (id, product_id, quantity, movement_type, reason, reference_id, created_by)
               VALUES ($1, $2, $3, 'IN', $4, $5, $6)`,
              [
                uuidv4(),
                item.product_id,
                item.quantity,
                `Challan Restock Cancellation (${challan.challan_number})`,
                challan.id,
                req.user!.id
              ]
            );
          }
        }
      }

      await txDb.execute(
        `UPDATE sales_challans SET status = 'CANCELLED', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [id]
      );

      return {
        challan_number: challan.challan_number,
        previous_status: challan.status,
        status: 'CANCELLED'
      };
    });

    return res.status(200).json({
      success: true,
      message: `Challan ${result.challan_number} cancelled successfully.`,
      data: result
    });
  } catch (err) {
    next(err);
  }
};
