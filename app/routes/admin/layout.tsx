import { Link, Outlet } from 'react-router';
import { Package, Plus, LayoutDashboard } from 'lucide-react';
import '~/styles/admin-layout.css';

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <div className="admin-header">
        <h1 className="admin-title">Admin Dashboard</h1>
        <p className="admin-subtitle">Manage your e-commerce store</p>
      </div>

      <div className="admin-nav-grid">
        <Link to="/admin" className="admin-nav-card">
          <LayoutDashboard className="admin-icon blue" />
          <span className="admin-nav-label">Dashboard</span>
        </Link>

        <Link to="/admin/products" className="admin-nav-card">
          <Package className="admin-icon blue" />
          <span className="admin-nav-label">Products</span>
        </Link>

        <Link to="/admin/products/new" className="admin-nav-card primary">
          <Plus className="admin-icon white" />
          <span className="admin-nav-label white">Add Product</span>
        </Link>
      </div>

      <Outlet />
    </div>
  );
}
