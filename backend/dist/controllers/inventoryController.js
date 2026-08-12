"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addStockIn = exports.getStockMovements = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errors_1 = require("../utils/errors");
const validators_1 = require("../validators");
const getStockMovements = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const search = req.query.search || '';
        const type = req.query.type || '';
        const productId = req.query.productId || '';
        const offset = (page - 1) * limit;
        let whereClause = 'WHERE 1=1';
        const params = [];
        if (search) {
            params.push(`%${search}%`);
            whereClause += ` AND (p.name LIKE $${params.length} OR p.sku LIKE $${params.length} OR m.reason LIKE $${params.length} OR u.name LIKE $${params.length})`;
        }
        if (type) {
            params.push(type);
            whereClause += ` AND m.movement_type = $${params.length}`;
        }
        if (productId) {
            params.push(productId);
            whereClause += ` AND m.product_id = $${params.length}`;
        }
        const countSql = `
      SELECT COUNT(*) as total 
      FROM stock_movements m
      JOIN products p ON m.product_id = p.id
      JOIN users u ON m.created_by = u.id
      ${whereClause}
    `;
        const countResult = await db_1.db.queryOne(countSql, params);
        const total = countResult ? Number(countResult.total) : 0;
        const dataParams = [...params, limit, offset];
        const dataSql = `
      SELECT m.*, p.name as product_name, p.sku, u.name as creator_name
      FROM stock_movements m
      JOIN products p ON m.product_id = p.id
      JOIN users u ON m.created_by = u.id
      ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
        const movements = await db_1.db.query(dataSql, dataParams);
        return res.status(200).json({
            success: true,
            data: movements,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getStockMovements = getStockMovements;
const addStockIn = async (req, res, next) => {
    try {
        const parsed = validators_1.stockInSchema.parse(req.body);
        if (!req.user)
            throw new errors_1.BadRequestError('User context required');
        const result = await (0, db_1.withTransaction)(async (txDb) => {
            const product = await txDb.queryOne('SELECT * FROM products WHERE id = $1', [parsed.product_id]);
            if (!product) {
                throw new errors_1.NotFoundError('Product not found');
            }
            const newStock = product.current_stock + parsed.quantity;
            await txDb.execute('UPDATE products SET current_stock = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
                newStock,
                parsed.product_id
            ]);
            const movementId = (0, uuid_1.v4)();
            await txDb.execute(`INSERT INTO stock_movements (id, product_id, quantity, movement_type, reason, created_by)
         VALUES ($1, $2, $3, 'IN', $4, $5)`, [movementId, parsed.product_id, parsed.quantity, parsed.reason, req.user.id]);
            return {
                product_id: product.id,
                product_name: product.name,
                previous_stock: product.current_stock,
                new_stock: newStock,
                quantity_added: parsed.quantity
            };
        });
        return res.status(200).json({
            success: true,
            message: `Successfully added ${parsed.quantity} units to stock for '${result.product_name}'`,
            data: result
        });
    }
    catch (err) {
        next(err);
    }
};
exports.addStockIn = addStockIn;
