import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';

export const AppLayout: React.FC = () => {
  const location = useLocation();

  const getPageTitle = (path: string) => {
    if (path.startsWith('/dashboard')) return { title: 'Operations Dashboard', subtitle: 'Live business analytics & stock metrics' };
    if (path.startsWith('/customers/')) return { title: 'Customer CRM Profile', subtitle: 'Detailed contact info & timeline follow-up history' };
    if (path.startsWith('/customers')) return { title: 'Customers Directory', subtitle: 'Wholesale client database & CRM status' };
    if (path.startsWith('/products')) return { title: 'Product Catalog', subtitle: 'SKU pricing, warehouse locations & low-stock alerts' };
    if (path.startsWith('/inventory')) return { title: 'Inventory & Audit Log', subtitle: 'Multi-warehouse stock movements & deposits' };
    if (path.startsWith('/challans/new')) return { title: 'Create Sales Challan', subtitle: 'Build delivery challan & calculate totals' };
    if (path.startsWith('/challans/')) return { title: 'Sales Challan Invoice', subtitle: 'Historic snapshot records & stock confirmation' };
    if (path.startsWith('/challans')) return { title: 'Sales Challans', subtitle: 'Wholesale order delivery tracking' };
    if (path.startsWith('/followups')) return { title: 'CRM Follow-up Scheduler', subtitle: 'Client call logs & pending reminders' };
    if (path.startsWith('/users')) return { title: 'User Administration', subtitle: 'Staff accounts & role RBAC controls' };
    if (path.startsWith('/settings')) return { title: 'System Settings', subtitle: 'Environment specifications & user context' };
    return { title: 'FlowTrades ERP', subtitle: 'Wholesale Operations Portal' };
  };

  const { title, subtitle } = getPageTitle(location.pathname);

  return (
    <div className="flex min-h-screen bg-[#0b1120] text-slate-100 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} subtitle={subtitle} />
        <main className="flex-1 pb-12">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
