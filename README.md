# ⚡ FlowTrades - Enterprise Mini ERP + CRM Operations Portal

FlowTrades is a production-grade Mini ERP & CRM Operations Portal designed for wholesale and distribution enterprises. Built with a modern, high-performance Node.js/TypeScript Express backend and a sleek React/TypeScript Vite frontend, FlowTrades automates multi-warehouse inventory management, customer CRM timelines, sales challans with atomic stock deduction, and role-based access control.

---

## 🌟 Key Features

- **Role-Based Access Control (RBAC)**: Enforced via JWT authentication and backend authorization middleware across 4 roles: `ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`.
- **Atomic Stock Deduction**: Draft sales challans do not affect inventory. Confirming a challan atomically checks stock availability for all products in a single database transaction, failing cleanly if any product stock is insufficient (stock never drops below 0).
- **Product Snapshot Integrity**: `sales_challan_items` stores historical snapshots (`product_name_snapshot`, `sku_snapshot`, `unit_price_snapshot`) to preserve historic financial records regardless of catalog updates.
- **Customer CRM Module**: Complete customer profile directory with business tax info, contact info, status filters, and interactive timeline follow-up history.
- **Multi-Warehouse Inventory & Audit Ledger**: Stock movement tracking (`IN` / `OUT`), automated low-stock warnings, and manual Stock IN deposit workflow.
- **CRM Follow-up Scheduler**: Integrated reminder calendar with contact modes and status workflows.
- **Global Command Palette (`Ctrl+K`)**: Instant search and fast navigation to any customer, product SKU, or sales challan.
- **Pre-populated Demo Data**: Includes 4 test accounts, 10 enterprise customers, 15 wholesale catalog products, initial stock movements, draft & confirmed challans.

---

## 🛠️ Mandatory Tech Stack

- **Backend**: Node.js, Express.js, TypeScript, REST API, JWT, bcryptjs, Zod validation.
- **Database Layer**: PostgreSQL driver (`pg`) with automated SQLite (`sqlite3`) fallback for zero-config local execution out-of-the-box.
- **Frontend**: React 18, Vite, TypeScript, React Router v6, Axios, Lucide React Icons, Tailwind CSS with sleek enterprise dark design.
- **DevOps**: Docker, Docker Compose, Postman API Collection.

---

## 🔐 Test Role Credentials

All accounts use password: `Password123!`

| Role | Email | Accessible Modules |
| :--- | :--- | :--- |
| **Admin** | `admin@flowtrades.com` | Full Access: Dashboard, Customers, Products, Inventory, Challans, Follow-ups, Users Admin, Settings |
| **Sales** | `sales@flowtrades.com` | Dashboard, Customers CRM, Sales Challans (Create & View), CRM Follow-ups, Settings |
| **Warehouse** | `warehouse@flowtrades.com` | Dashboard, Products Catalog, Inventory Stock Movements, Stock IN Deposits, Challans (View), Settings |
| **Accounts** | `accounts@flowtrades.com` | Dashboard, Customers (View), Sales Challans (Confirm & Financial Summary), Settings |

---

## 📐 Database Schema

```mermaid
erDiagram
    USERS ||--o{ STOCK_MOVEMENTS : "creates"
    USERS ||--o{ SALES_CHALLANS : "creates"
    USERS ||--o{ CUSTOMER_FOLLOWUPS : "creates"
    CUSTOMERS ||--o{ SALES_CHALLANS : "has"
    CUSTOMERS ||--o{ CUSTOMER_FOLLOWUPS : "has"
    PRODUCTS ||--o{ STOCK_MOVEMENTS : "tracks"
    SALES_CHALLANS ||--|{ SALES_CHALLAN_ITEMS : "contains"
    PRODUCTS ||--o{ SALES_CHALLAN_ITEMS : "referenced by"

    USERS {
        text id PK
        text name
        text email UK
        text password_hash
        text role
        integer is_active
        text created_at
    }

    CUSTOMERS {
        text id PK
        text name
        text mobile
        text email
        text business_name
        text gst_number
        text customer_type
        text address
        text status
        text next_followup_date
        text notes
    }

    PRODUCTS {
        text id PK
        text name
        text sku UK
        text category
        numeric unit_price
        integer current_stock
        integer min_stock_alert
        text location
    }

    STOCK_MOVEMENTS {
        text id PK
        text product_id FK
        integer quantity
        text movement_type
        text reason
        text reference_id
        text created_by FK
        text created_at
    }

    SALES_CHALLANS {
        text id PK
        text challan_number UK
        text customer_id FK
        integer total_quantity
        numeric total_amount
        text status
        text created_by FK
        text confirmed_at
    }

    SALES_CHALLAN_ITEMS {
        text id PK
        text challan_id FK
        text product_id FK
        text product_name_snapshot
        text sku_snapshot
        numeric unit_price_snapshot
        integer quantity
        numeric line_total
    }

    CUSTOMER_FOLLOWUPS {
        text id PK
        text customer_id FK
        text notes
        text followup_date
        text status
        text contact_mode
        text created_by FK
    }
```

---

## ⚡ Quick Start Guide (Local Execution)

### 1. Prerequisites
- Node.js v18+ and npm installed.

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed     # Automatically creates database schema & seeds demo records
npm run dev      # Starts Express server at http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev      # Starts Vite dev server at http://localhost:5173
```

Navigate to `http://localhost:5173` in your browser and use 1-click quick login buttons to evaluate all roles!

---

## 🐳 Docker Deployment

To run both backend API, PostgreSQL, and frontend via Docker:

```bash
docker-compose up --build
```
Access the portal at `http://localhost:5000`.

---

## 📄 Postman Collection

Import the included Postman Collection from `postman/FlowTrades_API.postman_collection.json` into Postman to test all REST endpoints with authentication and sample JSON payloads.
