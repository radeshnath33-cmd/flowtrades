"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errors_1 = require("../utils/errors");
const zod_1 = require("zod");
const errorHandler = (err, _req, res, _next) => {
    console.error('❌ [API Error]:', err);
    if (err instanceof errors_1.AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.details && { details: err.details })
        });
    }
    if (err instanceof zod_1.ZodError) {
        const formattedErrors = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: formattedErrors
        });
    }
    return res.status(500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
};
exports.errorHandler = errorHandler;
