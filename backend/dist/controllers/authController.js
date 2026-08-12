"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.login = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../config/db");
const errors_1 = require("../utils/errors");
const validators_1 = require("../validators");
const login = async (req, res, next) => {
    try {
        const parsed = validators_1.loginSchema.parse(req.body);
        const user = await db_1.db.queryOne('SELECT * FROM users WHERE email = $1', [parsed.email]);
        if (!user) {
            throw new errors_1.UnauthorizedError('Invalid credentials');
        }
        if (!user.is_active) {
            throw new errors_1.UnauthorizedError('Account is inactive. Contact Administrator.');
        }
        const isMatch = await bcryptjs_1.default.compare(parsed.password, user.password_hash || '');
        if (!isMatch) {
            throw new errors_1.UnauthorizedError('Invalid credentials');
        }
        const secret = process.env.JWT_SECRET || 'flowtrades_super_secret_jwt_key_2026_production_grade';
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name
        };
        const token = jsonwebtoken_1.default.sign(payload, secret, { expiresIn: '24h' });
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: payload
            }
        });
    }
    catch (err) {
        next(err);
    }
};
exports.login = login;
const getMe = async (req, res, next) => {
    try {
        if (!req.user) {
            throw new errors_1.UnauthorizedError();
        }
        const user = await db_1.db.queryOne('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1', [req.user.id]);
        if (!user) {
            throw new errors_1.UnauthorizedError('User not found');
        }
        return res.status(200).json({
            success: true,
            data: user
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getMe = getMe;
