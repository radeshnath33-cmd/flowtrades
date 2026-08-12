"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userUpdateSchema = exports.userCreateSchema = exports.followupSchema = exports.createChallanSchema = exports.challanItemSchema = exports.stockInSchema = exports.productSchema = exports.customerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required')
});
exports.customerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Customer name must be at least 2 characters'),
    mobile: zod_1.z.string().min(10, 'Mobile number must be at least 10 digits'),
    email: zod_1.z.string().email('Invalid email address'),
    business_name: zod_1.z.string().min(2, 'Business name is required'),
    gst_number: zod_1.z.string().optional().nullable(),
    customer_type: zod_1.z.enum(['Retail', 'Wholesale', 'Distributor']),
    address: zod_1.z.string().min(5, 'Address is required'),
    status: zod_1.z.enum(['Lead', 'Active', 'Inactive']),
    next_followup_date: zod_1.z.string().optional().nullable(),
    notes: zod_1.z.string().optional().nullable()
});
exports.productSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Product name is required'),
    sku: zod_1.z.string().min(3, 'SKU must be at least 3 characters'),
    category: zod_1.z.string().min(2, 'Category is required'),
    unit_price: zod_1.z.number().min(0, 'Unit price cannot be negative'),
    current_stock: zod_1.z.number().int().min(0, 'Current stock cannot be negative'),
    min_stock_alert: zod_1.z.number().int().min(0, 'Minimum stock alert cannot be negative'),
    location: zod_1.z.string().min(2, 'Warehouse location is required')
});
exports.stockInSchema = zod_1.z.object({
    product_id: zod_1.z.string().min(1, 'Product ID is required'),
    quantity: zod_1.z.number().int().min(1, 'Quantity must be at least 1'),
    reason: zod_1.z.string().min(3, 'Reason for stock addition is required')
});
exports.challanItemSchema = zod_1.z.object({
    product_id: zod_1.z.string().min(1, 'Product ID is required'),
    quantity: zod_1.z.number().int().min(1, 'Quantity must be at least 1')
});
exports.createChallanSchema = zod_1.z.object({
    customer_id: zod_1.z.string().min(1, 'Customer is required'),
    items: zod_1.z.array(exports.challanItemSchema).min(1, 'At least one product item is required')
});
exports.followupSchema = zod_1.z.object({
    customer_id: zod_1.z.string().min(1, 'Customer is required'),
    notes: zod_1.z.string().min(3, 'Follow-up notes are required'),
    followup_date: zod_1.z.string().min(1, 'Follow-up date is required'),
    status: zod_1.z.enum(['PENDING', 'COMPLETED', 'CANCELLED']),
    contact_mode: zod_1.z.string().default('Phone')
});
exports.userCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'User name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    role: zod_1.z.enum(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']),
    is_active: zod_1.z.boolean().default(true)
});
exports.userUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'User name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    role: zod_1.z.enum(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']),
    is_active: zod_1.z.boolean(),
    password: zod_1.z.string().min(6).optional()
});
