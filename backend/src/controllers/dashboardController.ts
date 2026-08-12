import { Response, NextFunction } from 'express';
import { db } from '../config/db';
import { DashboardStats, SalesChallan, StockMovement, CustomerFollowup, Product } from '../types';
import { AuthenticatedRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Customer metrics
    const totalCustomersRes = await db.queryOne<{ total: number }>('SELECT COUNT(*) as total FROM customers');
    const activeCustomersRes = await db.queryOne<{ total: number }>("SELECT COUNT(*) as total FROM customers WHERE status = 'Active'");

    // 2. Product & Inventory metrics
    const totalProductsRes = await db.queryOne<{ total: number }>('SELECT COUNT(*) as total FROM products');
    const lowStockRes = await db.queryOne<{ total: number }>('SELECT COUNT(*) as total FROM products WHERE current_stock <= min_stock_alert');
    const totalStockUnitsRes = await db.queryOne<{ total: number }>('SELECT COALESCE(SUM(current_stock), 0) as total FROM products');

    // 3. Sales Challan metrics
    const draftChallansRes = await db.queryOne<{ total: number }>("SELECT COUNT(*) as total FROM sales_challans WHERE status = 'DRAFT'");
    const confirmedChallansRes = await db.queryOne<{ total: number }>("SELECT COUNT(*) as total FROM sales_challans WHERE status = 'CONFIRMED'");
    const totalRevenueRes = await db.queryOne<{ total: number }>("SELECT COALESCE(SUM(total_amount), 0) as total FROM sales_challans WHERE status = 'CONFIRMED'");

    // 4. Follow-up metrics
    const pendingFollowupsRes = await db.queryOne<{ total: number }>("SELECT COUNT(*) as total FROM customer_followups WHERE status = 'PENDING'");

    // 5. Recent Challans
    const recentChallans = await db.query<SalesChallan>(
      `SELECT c.*, cust.name as customer_name, cust.business_name as customer_business
       FROM sales_challans c
       JOIN customers cust ON c.customer_id = cust.id
       ORDER BY c.created_at DESC
       LIMIT 5`
    );

    // 6. Recent Stock Movements
    const recentMovements = await db.query<StockMovement>(
      `SELECT m.*, p.name as product_name, p.sku, u.name as creator_name
       FROM stock_movements m
       JOIN products p ON m.product_id = p.id
       JOIN users u ON m.created_by = u.id
       ORDER BY m.created_at DESC
       LIMIT 5`
    );

    // 7. Upcoming Follow-ups
    const upcomingFollowups = await db.query<CustomerFollowup>(
      `SELECT f.*, c.name as customer_name, c.business_name as customer_business, u.name as creator_name
       FROM customer_followups f
       JOIN customers c ON f.customer_id = c.id
       JOIN users u ON f.created_by = u.id
       WHERE f.status = 'PENDING'
       ORDER BY f.followup_date ASC
       LIMIT 5`
    );

    // 8. Low Stock Alert Items
    const lowStockItems = await db.query<Product>(
      `SELECT * FROM products WHERE current_stock <= min_stock_alert ORDER BY current_stock ASC LIMIT 5`
    );

    const stats: DashboardStats = {
      totalCustomers: totalCustomersRes ? Number(totalCustomersRes.total) : 0,
      activeCustomers: activeCustomersRes ? Number(activeCustomersRes.total) : 0,
      totalProducts: totalProductsRes ? Number(totalProductsRes.total) : 0,
      lowStockProducts: lowStockRes ? Number(lowStockRes.total) : 0,
      totalStockUnits: totalStockUnitsRes ? Number(totalStockUnitsRes.total) : 0,
      draftChallans: draftChallansRes ? Number(draftChallansRes.total) : 0,
      confirmedChallans: confirmedChallansRes ? Number(confirmedChallansRes.total) : 0,
      totalRevenue: totalRevenueRes ? Number(totalRevenueRes.total) : 0,
      upcomingFollowupsCount: pendingFollowupsRes ? Number(pendingFollowupsRes.total) : 0,
      recentChallans,
      recentMovements,
      upcomingFollowups,
      lowStockItems
    };

    return res.status(200).json({
      success: true,
      data: stats
    });
  } catch (err) {
    next(err);
  }
};
