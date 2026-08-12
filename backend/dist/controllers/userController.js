"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.createUser = exports.getUsers = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const uuid_1 = require("uuid");
const db_1 = require("../config/db");
const errors_1 = require("../utils/errors");
const validators_1 = require("../validators");
const getUsers = async (req, res, next) => {
    try {
        const users = await db_1.db.query(`SELECT id, name, email, role, is_active, created_at, updated_at FROM users ORDER BY created_at ASC`);
        return res.status(200).json({
            success: true,
            data: users
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getUsers = getUsers;
const createUser = async (req, res, next) => {
    try {
        const parsed = validators_1.userCreateSchema.parse(req.body);
        const existing = await db_1.db.queryOne('SELECT id FROM users WHERE email = $1', [parsed.email]);
        if (existing) {
            throw new errors_1.ConflictError('A user with this email address already exists');
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const passwordHash = await bcryptjs_1.default.hash(parsed.password, salt);
        const newId = (0, uuid_1.v4)();
        await db_1.db.execute(`INSERT INTO users (id, name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)`, [newId, parsed.name, parsed.email, passwordHash, parsed.role, parsed.is_active ? 1 : 0]);
        const created = await db_1.db.queryOne('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1', [newId]);
        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: created
        });
    }
    catch (err) {
        next(err);
    }
};
exports.createUser = createUser;
const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const parsed = validators_1.userUpdateSchema.parse(req.body);
        const existing = await db_1.db.queryOne('SELECT id FROM users WHERE id = $1', [id]);
        if (!existing) {
            throw new errors_1.NotFoundError('User not found');
        }
        const emailCheck = await db_1.db.queryOne('SELECT id FROM users WHERE email = $1 AND id != $2', [parsed.email, id]);
        if (emailCheck) {
            throw new errors_1.ConflictError('Another user with this email address already exists');
        }
        if (parsed.password) {
            const salt = await bcryptjs_1.default.genSalt(10);
            const passwordHash = await bcryptjs_1.default.hash(parsed.password, salt);
            await db_1.db.execute(`UPDATE users SET name = $1, email = $2, role = $3, is_active = $4, password_hash = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6`, [parsed.name, parsed.email, parsed.role, parsed.is_active ? 1 : 0, passwordHash, id]);
        }
        else {
            await db_1.db.execute(`UPDATE users SET name = $1, email = $2, role = $3, is_active = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5`, [parsed.name, parsed.email, parsed.role, parsed.is_active ? 1 : 0, id]);
        }
        const updated = await db_1.db.queryOne('SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1', [id]);
        return res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: updated
        });
    }
    catch (err) {
        next(err);
    }
};
exports.updateUser = updateUser;
