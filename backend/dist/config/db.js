"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
exports.withTransaction = withTransaction;
exports.initDatabaseSchema = initDatabaseSchema;
const pg_1 = require("pg");
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const usePostgres = !!process.env.DATABASE_URL;
let pgPool = null;
let sqliteDb = null;
if (usePostgres) {
    pgPool = new pg_1.Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
    console.log('🔗 [Database] Configured PostgreSQL Pool');
}
else {
    const dbDir = path_1.default.join(__dirname, '../../data');
    if (!fs_1.default.existsSync(dbDir)) {
        fs_1.default.mkdirSync(dbDir, { recursive: true });
    }
    const dbPath = path_1.default.join(dbDir, 'flowtrades.sqlite');
    sqliteDb = new sqlite3_1.default.Database(dbPath);
    console.log(`🔗 [Database] Configured SQLite instance at: ${dbPath}`);
}
function convertPgSqlToSqlite(sql) {
    let result = sql.replace(/\$\d+/g, '?');
    result = result.replace(/NOW\(\)/gi, "(datetime('now'))");
    return result;
}
exports.db = {
    async query(sql, params = []) {
        if (usePostgres && pgPool) {
            const res = await pgPool.query(sql, params);
            return res.rows;
        }
        else if (sqliteDb) {
            const formattedSql = convertPgSqlToSqlite(sql);
            return new Promise((resolve, reject) => {
                sqliteDb.all(formattedSql, params, (err, rows) => {
                    if (err)
                        return reject(err);
                    resolve(rows);
                });
            });
        }
        throw new Error('Database connection not initialized');
    },
    async queryOne(sql, params = []) {
        const rows = await this.query(sql, params);
        return rows.length > 0 ? rows[0] : null;
    },
    async execute(sql, params = []) {
        if (usePostgres && pgPool) {
            const res = await pgPool.query(sql, params);
            return { affectedRows: res.rowCount || 0 };
        }
        else if (sqliteDb) {
            const formattedSql = convertPgSqlToSqlite(sql);
            return new Promise((resolve, reject) => {
                sqliteDb.run(formattedSql, params, function (err) {
                    if (err)
                        return reject(err);
                    resolve({ affectedRows: this.changes });
                });
            });
        }
        throw new Error('Database connection not initialized');
    }
};
async function withTransaction(callback) {
    if (usePostgres && pgPool) {
        const client = await pgPool.connect();
        try {
            await client.query('BEGIN');
            const txDb = {
                async query(sql, params = []) {
                    const res = await client.query(sql, params);
                    return res.rows;
                },
                async queryOne(sql, params = []) {
                    const rows = await this.query(sql, params);
                    return rows.length > 0 ? rows[0] : null;
                },
                async execute(sql, params = []) {
                    const res = await client.query(sql, params);
                    return { affectedRows: res.rowCount || 0 };
                }
            };
            const result = await callback(txDb);
            await client.query('COMMIT');
            return result;
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
    else if (sqliteDb) {
        return new Promise((resolve, reject) => {
            sqliteDb.serialize(async () => {
                try {
                    await new Promise((res, rej) => sqliteDb.run('BEGIN TRANSACTION', (err) => (err ? rej(err) : res())));
                    const result = await callback(exports.db);
                    await new Promise((res, rej) => sqliteDb.run('COMMIT', (err) => (err ? rej(err) : res())));
                    resolve(result);
                }
                catch (err) {
                    sqliteDb.run('ROLLBACK');
                    reject(err);
                }
            });
        });
    }
    throw new Error('Database connection not initialized');
}
async function initDatabaseSchema() {
    console.log('⚡ Initializing Database Schema...');
    const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS')),
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;
    const createCustomersTable = `
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      business_name TEXT NOT NULL,
      gst_number TEXT,
      customer_type TEXT NOT NULL CHECK(customer_type IN ('Retail', 'Wholesale', 'Distributor')),
      address TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Lead', 'Active', 'Inactive')),
      next_followup_date TEXT,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;
    const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      unit_price NUMERIC NOT NULL CHECK(unit_price >= 0),
      current_stock INTEGER NOT NULL CHECK(current_stock >= 0),
      min_stock_alert INTEGER NOT NULL CHECK(min_stock_alert >= 0),
      location TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `;
    const createStockMovementsTable = `
    CREATE TABLE IF NOT EXISTS stock_movements (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      movement_type TEXT NOT NULL CHECK(movement_type IN ('IN', 'OUT')),
      reason TEXT NOT NULL,
      reference_id TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );
  `;
    const createSalesChallansTable = `
    CREATE TABLE IF NOT EXISTS sales_challans (
      id TEXT PRIMARY KEY,
      challan_number TEXT NOT NULL UNIQUE,
      customer_id TEXT NOT NULL,
      total_quantity INTEGER NOT NULL DEFAULT 0,
      total_amount NUMERIC NOT NULL DEFAULT 0,
      status TEXT NOT NULL CHECK(status IN ('DRAFT', 'CONFIRMED', 'CANCELLED')),
      created_by TEXT NOT NULL,
      confirmed_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );
  `;
    const createSalesChallanItemsTable = `
    CREATE TABLE IF NOT EXISTS sales_challan_items (
      id TEXT PRIMARY KEY,
      challan_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name_snapshot TEXT NOT NULL,
      sku_snapshot TEXT NOT NULL,
      unit_price_snapshot NUMERIC NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      line_total NUMERIC NOT NULL,
      FOREIGN KEY (challan_id) REFERENCES sales_challans(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `;
    const createCustomerFollowupsTable = `
    CREATE TABLE IF NOT EXISTS customer_followups (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      notes TEXT NOT NULL,
      followup_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('PENDING', 'COMPLETED', 'CANCELLED')),
      contact_mode TEXT NOT NULL DEFAULT 'Phone',
      created_by TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );
  `;
    await exports.db.execute(createUsersTable);
    await exports.db.execute(createCustomersTable);
    await exports.db.execute(createProductsTable);
    await exports.db.execute(createStockMovementsTable);
    await exports.db.execute(createSalesChallansTable);
    await exports.db.execute(createSalesChallanItemsTable);
    await exports.db.execute(createCustomerFollowupsTable);
    console.log('✅ [Database] All tables initialized successfully.');
}
