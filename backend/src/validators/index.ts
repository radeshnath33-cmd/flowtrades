import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const customerSchema = z.object({
  name: z.string().min(2, 'Customer name must be at least 2 characters'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  email: z.string().email('Invalid email address'),
  business_name: z.string().min(2, 'Business name is required'),
  gst_number: z.string().optional().nullable(),
  customer_type: z.enum(['Retail', 'Wholesale', 'Distributor']),
  address: z.string().min(5, 'Address is required'),
  status: z.enum(['Lead', 'Active', 'Inactive']),
  next_followup_date: z.string().optional().nullable(),
  notes: z.string().optional().nullable()
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  sku: z.string().min(3, 'SKU must be at least 3 characters'),
  category: z.string().min(2, 'Category is required'),
  unit_price: z.number().min(0, 'Unit price cannot be negative'),
  current_stock: z.number().int().min(0, 'Current stock cannot be negative'),
  min_stock_alert: z.number().int().min(0, 'Minimum stock alert cannot be negative'),
  location: z.string().min(2, 'Warehouse location is required')
});

export const stockInSchema = z.object({
  product_id: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  reason: z.string().min(3, 'Reason for stock addition is required')
});

export const challanItemSchema = z.object({
  product_id: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1')
});

export const createChallanSchema = z.object({
  customer_id: z.string().min(1, 'Customer is required'),
  items: z.array(challanItemSchema).min(1, 'At least one product item is required')
});

export const followupSchema = z.object({
  customer_id: z.string().min(1, 'Customer is required'),
  notes: z.string().min(3, 'Follow-up notes are required'),
  followup_date: z.string().min(1, 'Follow-up date is required'),
  status: z.enum(['PENDING', 'COMPLETED', 'CANCELLED']),
  contact_mode: z.string().default('Phone')
});

export const userCreateSchema = z.object({
  name: z.string().min(2, 'User name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']),
  is_active: z.boolean().default(true)
});

export const userUpdateSchema = z.object({
  name: z.string().min(2, 'User name is required'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']),
  is_active: z.boolean(),
  password: z.string().min(6).optional()
});
