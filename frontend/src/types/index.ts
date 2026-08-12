export type UserRole = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type CustomerType = 'Retail' | 'Wholesale' | 'Distributor';
export type CustomerStatus = 'Lead' | 'Active' | 'Inactive';

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  business_name: string;
  gst_number?: string | null;
  customer_type: CustomerType;
  address: string;
  status: CustomerStatus;
  next_followup_date?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
  followups?: CustomerFollowup[];
  challans?: SalesChallan[];
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit_price: number;
  current_stock: number;
  min_stock_alert: number;
  location: string;
  created_at?: string;
  updated_at?: string;
  is_low_stock?: boolean;
  movements?: StockMovement[];
}

export type StockMovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  product_id: string;
  product_name?: string;
  sku?: string;
  quantity: number;
  movement_type: StockMovementType;
  reason: string;
  reference_id?: string | null;
  created_by: string;
  creator_name?: string;
  created_at?: string;
}

export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface SalesChallanItem {
  id: string;
  challan_id: string;
  product_id: string;
  product_name_snapshot: string;
  sku_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  line_total: number;
  live_current_stock?: number;
}

export interface SalesChallan {
  id: string;
  challan_number: string;
  customer_id: string;
  customer_name?: string;
  customer_business?: string;
  customer_mobile?: string;
  customer_email?: string;
  customer_address?: string;
  customer_gst?: string;
  total_quantity: number;
  total_amount: number;
  status: ChallanStatus;
  created_by: string;
  creator_name?: string;
  confirmed_at?: string | null;
  created_at?: string;
  updated_at?: string;
  items?: SalesChallanItem[];
}

export type FollowupStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface CustomerFollowup {
  id: string;
  customer_id: string;
  customer_name?: string;
  customer_business?: string;
  notes: string;
  followup_date: string;
  status: FollowupStatus;
  contact_mode: string;
  created_by: string;
  creator_name?: string;
  created_at?: string;
}

export interface DashboardStats {
  totalCustomers: number;
  activeCustomers: number;
  totalProducts: number;
  lowStockProducts: number;
  totalStockUnits: number;
  draftChallans: number;
  confirmedChallans: number;
  totalRevenue: number;
  upcomingFollowupsCount: number;
  recentChallans: SalesChallan[];
  recentMovements: StockMovement[];
  upcomingFollowups: CustomerFollowup[];
  lowStockItems: Product[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
