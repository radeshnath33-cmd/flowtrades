"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const uuid_1 = require("uuid");
const db_1 = require("./config/db");
async function seedDatabase() {
    console.log('🌱 Starting FlowTrades Enterprise Database Seeding...');
    await (0, db_1.initDatabaseSchema)();
    // 1. Check if seed data already exists
    const existingUsers = await db_1.db.queryOne('SELECT COUNT(*) as count FROM users');
    if (existingUsers && Number(existingUsers.count) > 0) {
        console.log('ℹ️ Database already seeded. Skipping initial seed.');
        return;
    }
    const defaultPassword = 'Password123!';
    const salt = await bcryptjs_1.default.genSalt(10);
    const passwordHash = await bcryptjs_1.default.hash(defaultPassword, salt);
    await (0, db_1.withTransaction)(async (txDb) => {
        // -------------------------------------------------------------
        // 1. SEED USERS (4 ROLES)
        // -------------------------------------------------------------
        const adminId = 'u-admin-001';
        const salesId = 'u-sales-001';
        const warehouseId = 'u-wh-001';
        const accountsId = 'u-acc-001';
        const users = [
            { id: adminId, name: 'Admin Administrator', email: 'admin@flowtrades.com', role: 'ADMIN' },
            { id: salesId, name: 'Sarah Sales Manager', email: 'sales@flowtrades.com', role: 'SALES' },
            { id: warehouseId, name: 'Walter Warehouse Officer', email: 'warehouse@flowtrades.com', role: 'WAREHOUSE' },
            { id: accountsId, name: 'Alex Accounts Executive', email: 'accounts@flowtrades.com', role: 'ACCOUNTS' }
        ];
        for (const u of users) {
            await txDb.execute(`INSERT INTO users (id, name, email, password_hash, role, is_active) VALUES ($1, $2, $3, $4, $5, 1)`, [u.id, u.name, u.email, passwordHash, u.role]);
        }
        console.log('  ✅ Seeded 4 Enterprise System Users');
        // -------------------------------------------------------------
        // 2. SEED CUSTOMERS (12 ENTERPRISE CLIENTS)
        // -------------------------------------------------------------
        const customers = [
            {
                id: 'c-001',
                name: 'Rajesh Sharma',
                mobile: '+91 98765 43210',
                email: 'rajesh@apexindustrial.com',
                business_name: 'Apex Industrial Solutions',
                gst_number: '27AAACA123411Z5',
                customer_type: 'Wholesale',
                address: 'Plot 42, MIDC Industrial Area, Andheri East, Mumbai, Maharashtra 400093',
                status: 'Active',
                next_followup_date: '2026-08-15',
                notes: 'Key client for hydraulic pump distribution. Discuss bulk annual contract.'
            },
            {
                id: 'c-002',
                name: 'Anita Verma',
                mobile: '+91 98111 22334',
                email: 'anita@nexuslogistics.in',
                business_name: 'Nexus Logistics & Supply',
                gst_number: '07BBBCC567822Z9',
                customer_type: 'Distributor',
                address: 'Building 14, Okhla Phase III, New Delhi 110020',
                status: 'Active',
                next_followup_date: '2026-08-18',
                notes: 'Inquired about regional distribution rights for electric motors.'
            },
            {
                id: 'c-003',
                name: 'Siddharth Patel',
                mobile: '+91 99000 88776',
                email: 'spatel@gujarattech.com',
                business_name: 'Gujarat Tech Hardware Ltd',
                gst_number: '24CCCDD901233Z1',
                customer_type: 'Wholesale',
                address: 'GIDC Estate, Phase 2, Vatva, Ahmedabad, Gujarat 382445',
                status: 'Active',
                next_followup_date: '2026-08-20',
                notes: 'Regular monthly order of pneumatic valves.'
            },
            {
                id: 'c-004',
                name: 'Vikram Malhotra',
                mobile: '+91 97654 32109',
                email: 'vikram@malhotramotors.in',
                business_name: 'Malhotra Auto Components',
                gst_number: '03DDDEE345644Z3',
                customer_type: 'Distributor',
                address: 'Industrial Focal Point, Phase V, Ludhiana, Punjab 141010',
                status: 'Active',
                next_followup_date: '2026-08-22',
                notes: 'Requires customized invoice payment terms (Net-45).'
            },
            {
                id: 'c-005',
                name: 'Priya Sundaram',
                mobile: '+91 94440 11223',
                email: 'priya@southerngears.com',
                business_name: 'Southern Engineering & Gears',
                gst_number: '33EEEFF789055Z7',
                customer_type: 'Wholesale',
                address: 'Ambattur Industrial Estate, Chennai, Tamil Nadu 600058',
                status: 'Active',
                next_followup_date: '2026-08-14',
                notes: 'Pending quote approval for heavy duty gearboxes.'
            },
            {
                id: 'c-006',
                name: 'Mehul Mehta',
                mobile: '+91 98200 12345',
                email: 'mehul@mehtaelectricals.com',
                business_name: 'Mehta Electricals Retail',
                gst_number: '27FFFGG123466Z8',
                customer_type: 'Retail',
                address: 'Lamington Road, Grant Road, Mumbai, Maharashtra 400007',
                status: 'Lead',
                next_followup_date: '2026-08-16',
                notes: 'New retail outlet looking to stock smart circuit breakers.'
            },
            {
                id: 'c-007',
                name: 'Karan Joshi',
                mobile: '+91 91234 56789',
                email: 'karan@puneinfra.com',
                business_name: 'Pune Infra Equipment Pvt Ltd',
                gst_number: '27GGGHH567877Z2',
                customer_type: 'Distributor',
                address: 'Bhosari Industrial Area, Pune, Maharashtra 411026',
                status: 'Active',
                next_followup_date: '2026-08-25',
                notes: 'Demanding immediate dispatch for high-pressure hoses.'
            },
            {
                id: 'c-008',
                name: 'Deepak Roy',
                mobile: '+91 93300 44556',
                email: 'droy@bengaltrade.in',
                business_name: 'Bengal Trade Alliance',
                gst_number: '19HHHII901288Z4',
                customer_type: 'Wholesale',
                address: 'Taratala Industrial Estate, Kolkata, West Bengal 700088',
                status: 'Inactive',
                next_followup_date: null,
                notes: 'Temporarily halted operations due to warehouse renovation.'
            },
            {
                id: 'c-009',
                name: 'Rohan Deshmukh',
                mobile: '+91 97111 88990',
                email: 'rohan@deshmukh-enterprises.com',
                business_name: 'Deshmukh Enterprises',
                gst_number: '27IIIJJ345699Z6',
                customer_type: 'Retail',
                address: 'Waluj Industrial Area, Chhatrapati Sambhajinagar 431136',
                status: 'Lead',
                next_followup_date: '2026-08-17',
                notes: 'Sent pricing catalog via WhatsApp.'
            },
            {
                id: 'c-010',
                name: 'Sunil Rao',
                mobile: '+91 98450 67890',
                email: 'sunil@deccanmachinery.com',
                business_name: 'Deccan Machinery Hub',
                gst_number: '29JJJKK789000Z1',
                customer_type: 'Wholesale',
                address: 'Peenya Industrial Area, Bengaluru, Karnataka 560058',
                status: 'Active',
                next_followup_date: '2026-08-19',
                notes: 'Top tier partner. Urgent demand for bearing sets.'
            }
        ];
        for (const c of customers) {
            await txDb.execute(`INSERT INTO customers (id, name, mobile, email, business_name, gst_number, customer_type, address, status, next_followup_date, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`, [c.id, c.name, c.mobile, c.email, c.business_name, c.gst_number, c.customer_type, c.address, c.status, c.next_followup_date, c.notes]);
        }
        console.log('  ✅ Seeded 10 Enterprise Customer Profiles');
        // -------------------------------------------------------------
        // 3. SEED PRODUCTS (15 INDUSTRIAL/WHOLESALE PRODUCTS)
        // -------------------------------------------------------------
        const products = [
            { id: 'p-001', name: '3-Phase Electric Motor 10HP', sku: 'MOT-3P-010', category: 'Motors & Drives', unit_price: 18500, current_stock: 45, min_stock_alert: 10, location: 'Bay A1-R3' },
            { id: 'p-002', name: 'Hydraulic Piston Pump 250 Bar', sku: 'PMP-HYD-250', category: 'Hydraulics', unit_price: 32000, current_stock: 12, min_stock_alert: 5, location: 'Bay A2-R1' },
            { id: 'p-003', name: 'Industrial Pneumatic Valve 1/2"', sku: 'VLV-PNM-012', category: 'Pneumatics', unit_price: 2400, current_stock: 180, min_stock_alert: 30, location: 'Bay B1-R4' },
            { id: 'p-004', name: 'Heavy Duty Planetary Gearbox 1:50', sku: 'GRB-PLN-150', category: 'Transmission', unit_price: 45000, current_stock: 4, min_stock_alert: 5, location: 'Bay C3-R2' }, // Low stock!
            { id: 'p-005', name: 'Smart Digital Circuit Breaker 63A', sku: 'ELC-CB-063', category: 'Electrical', unit_price: 4800, current_stock: 95, min_stock_alert: 20, location: 'Bay D1-R1' },
            { id: 'p-006', name: 'High-Pressure Reinforced Rubber Hose 20m', sku: 'HSE-HPR-020', category: 'Hydraulics', unit_price: 6500, current_stock: 35, min_stock_alert: 8, location: 'Bay B3-R2' },
            { id: 'p-007', name: 'Precision Tapered Roller Bearing Set', sku: 'BRG-TPR-088', category: 'Bearings', unit_price: 1850, current_stock: 3, min_stock_alert: 15, location: 'Bay E1-R2' }, // Low stock!
            { id: 'p-008', name: 'Digital Ultrasonic Flow Meter', sku: 'MET-USF-001', category: 'Instrumentation', unit_price: 28900, current_stock: 15, min_stock_alert: 4, location: 'Bay D2-R3' },
            { id: 'p-009', name: 'Stainless Steel Flange Valve 3"', sku: 'VLV-SSF-003', category: 'Pneumatics', unit_price: 8900, current_stock: 50, min_stock_alert: 10, location: 'Bay B2-R1' },
            { id: 'p-010', name: 'Industrial Variable Frequency Drive 15kW', sku: 'VFD-IND-015', category: 'Motors & Drives', unit_price: 54000, current_stock: 8, min_stock_alert: 3, location: 'Bay A1-R1' },
            { id: 'p-011', name: 'Polyurethane Conveyor Belt 50m', sku: 'BLT-CNV-050', category: 'Transmission', unit_price: 22500, current_stock: 2, min_stock_alert: 4, location: 'Bay C1-R4' }, // Low stock!
            { id: 'p-012', name: 'Automated Pressure Regulator Module', sku: 'REG-PRS-100', category: 'Instrumentation', unit_price: 11200, current_stock: 28, min_stock_alert: 6, location: 'Bay D3-R1' },
            { id: 'p-013', name: 'Double-Acting Hydraulic Cylinder 500mm', sku: 'CYL-HYD-500', category: 'Hydraulics', unit_price: 27500, current_stock: 19, min_stock_alert: 5, location: 'Bay A3-R2' },
            { id: 'p-014', name: 'Industrial Thermal Overload Relay', sku: 'ELC-TOR-032', category: 'Electrical', unit_price: 1950, current_stock: 120, min_stock_alert: 25, location: 'Bay D1-R5' },
            { id: 'p-015', name: 'Cast Iron Shaft Coupling 50mm', sku: 'CPL-SHA-050', category: 'Transmission', unit_price: 3400, current_stock: 65, min_stock_alert: 12, location: 'Bay C2-R3' }
        ];
        for (const p of products) {
            await txDb.execute(`INSERT INTO products (id, name, sku, category, unit_price, current_stock, min_stock_alert, location)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [p.id, p.name, p.sku, p.category, p.unit_price, p.current_stock, p.min_stock_alert, p.location]);
            // Record initial stock movement log
            await txDb.execute(`INSERT INTO stock_movements (id, product_id, quantity, movement_type, reason, created_by)
         VALUES ($1, $2, $3, 'IN', 'Initial Warehouse Batch Deposit', $4)`, [(0, uuid_1.v4)(), p.id, p.current_stock, warehouseId]);
        }
        console.log('  ✅ Seeded 15 Industrial Products & Initial Stock Movements');
        // -------------------------------------------------------------
        // 4. SEED CRM FOLLOW-UPS
        // -------------------------------------------------------------
        const followups = [
            {
                id: 'f-001',
                customer_id: 'c-001',
                notes: 'Discuss annual volume discount for 3-Phase Electric Motors.',
                followup_date: '2026-08-15',
                status: 'PENDING',
                contact_mode: 'In-Person Meeting',
                created_by: salesId
            },
            {
                id: 'f-002',
                customer_id: 'c-002',
                notes: 'Send updated product brochure for VFD drives and smart breakers.',
                followup_date: '2026-08-18',
                status: 'PENDING',
                contact_mode: 'Email',
                created_by: salesId
            },
            {
                id: 'f-003',
                customer_id: 'c-005',
                notes: 'Clarified payment terms (30 days credit). Sent proforma invoice.',
                followup_date: '2026-08-10',
                status: 'COMPLETED',
                contact_mode: 'Phone',
                created_by: salesId
            },
            {
                id: 'f-004',
                customer_id: 'c-007',
                notes: 'Confirm dispatch date for hydraulic cylinder order.',
                followup_date: '2026-08-25',
                status: 'PENDING',
                contact_mode: 'Phone',
                created_by: adminId
            }
        ];
        for (const f of followups) {
            await txDb.execute(`INSERT INTO customer_followups (id, customer_id, notes, followup_date, status, contact_mode, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`, [f.id, f.customer_id, f.notes, f.followup_date, f.status, f.contact_mode, f.created_by]);
        }
        console.log('  ✅ Seeded CRM Follow-ups');
        // -------------------------------------------------------------
        // 5. SEED SALES CHALLANS (DRAFT & CONFIRMED WITH SNAPSHOTS)
        // -------------------------------------------------------------
        // Challan 1: Confirmed
        const sc1Id = 'sc-001';
        await txDb.execute(`INSERT INTO sales_challans (id, challan_number, customer_id, total_quantity, total_amount, status, created_by, confirmed_at)
       VALUES ($1, 'SC-2026-00001', 'c-001', 5, 92500, 'CONFIRMED', $2, CURRENT_TIMESTAMP)`, [sc1Id, salesId]);
        await txDb.execute(`INSERT INTO sales_challan_items (id, challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity, line_total)
       VALUES ($1, $2, 'p-001', '3-Phase Electric Motor 10HP', 'MOT-3P-010', 18500, 5, 92500)`, [(0, uuid_1.v4)(), sc1Id]);
        // Challan 2: Draft
        const sc2Id = 'sc-002';
        await txDb.execute(`INSERT INTO sales_challans (id, challan_number, customer_id, total_quantity, total_amount, status, created_by)
       VALUES ($1, 'SC-2026-00002', 'c-003', 10, 24000, 'DRAFT', $2)`, [sc2Id, salesId]);
        await txDb.execute(`INSERT INTO sales_challan_items (id, challan_id, product_id, product_name_snapshot, sku_snapshot, unit_price_snapshot, quantity, line_total)
       VALUES ($1, $2, 'p-003', 'Industrial Pneumatic Valve 1/2"', 'VLV-PNM-012', 2400, 10, 24000)`, [(0, uuid_1.v4)(), sc2Id]);
        console.log('  ✅ Seeded Sales Challans with Product Snapshots');
    });
    console.log('🎉 FlowTrades Database Seeding Completed Successfully!');
}
if (require.main === module) {
    seedDatabase()
        .then(() => process.exit(0))
        .catch((err) => {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    });
}
