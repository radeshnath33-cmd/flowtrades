"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFollowupStatus = exports.createFollowup = exports.getFollowups = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errors_1 = require("../utils/errors");
const validators_1 = require("../validators");
const getFollowups = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const status = req.query.status || '';
        const customerId = req.query.customerId || '';
        const offset = (page - 1) * limit;
        let whereClause = 'WHERE 1=1';
        const params = [];
        if (status) {
            params.push(status);
            whereClause += ` AND f.status = $${params.length}`;
        }
        if (customerId) {
            params.push(customerId);
            whereClause += ` AND f.customer_id = $${params.length}`;
        }
        const countSql = `SELECT COUNT(*) as total FROM customer_followups f ${whereClause}`;
        const countResult = await db_1.db.queryOne(countSql, params);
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
        const followups = await db_1.db.query(dataSql, dataParams);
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
    }
    catch (err) {
        next(err);
    }
};
exports.getFollowups = getFollowups;
const createFollowup = async (req, res, next) => {
    try {
        const parsed = validators_1.followupSchema.parse(req.body);
        if (!req.user)
            throw new errors_1.BadRequestError('User context missing');
        const customer = await db_1.db.queryOne('SELECT id FROM customers WHERE id = $1', [parsed.customer_id]);
        if (!customer) {
            throw new errors_1.NotFoundError('Customer not found');
        }
        const newId = (0, uuid_1.v4)();
        const sql = `
      INSERT INTO customer_followups (id, customer_id, notes, followup_date, status, contact_mode, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;
        await db_1.db.execute(sql, [
            newId,
            parsed.customer_id,
            parsed.notes,
            parsed.followup_date,
            parsed.status,
            parsed.contact_mode,
            req.user.id
        ]);
        // Automatically update customer's next_followup_date
        await db_1.db.execute('UPDATE customers SET next_followup_date = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
            parsed.followup_date,
            parsed.customer_id
        ]);
        const created = await db_1.db.queryOne(`SELECT f.*, c.name as customer_name, u.name as creator_name
       FROM customer_followups f
       JOIN customers c ON f.customer_id = c.id
       JOIN users u ON f.created_by = u.id
       WHERE f.id = $1`, [newId]);
        return res.status(201).json({
            success: true,
            message: 'Follow-up reminder recorded successfully',
            data: created
        });
    }
    catch (err) {
        next(err);
    }
};
exports.createFollowup = createFollowup;
const updateFollowupStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!['PENDING', 'COMPLETED', 'CANCELLED'].includes(status)) {
            throw new errors_1.BadRequestError('Invalid status value');
        }
        const followup = await db_1.db.queryOne('SELECT id FROM customer_followups WHERE id = $1', [id]);
        if (!followup) {
            throw new errors_1.NotFoundError('Follow-up record not found');
        }
        await db_1.db.execute('UPDATE customer_followups SET status = $1 WHERE id = $2', [status, id]);
        return res.status(200).json({
            success: true,
            message: `Follow-up status updated to ${status}`
        });
    }
    catch (err) {
        next(err);
    }
};
exports.updateFollowupStatus = updateFollowupStatus;
