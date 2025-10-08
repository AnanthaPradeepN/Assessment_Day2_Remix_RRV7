import { Link, Outlet } from 'react-router';
import { Package, Plus, LayoutDashboard } from 'lucide-react';

export default function AdminLayout() {
  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 text-white p-8 rounded-xl">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-slate-200">Manage your e-commerce store</p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Link
          to="/admin"
          className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all flex items-center space-x-3"
        >
          <LayoutDashboard className="w-5 h-5 text-blue-600" />
          <span className="font-medium text-gray-900">Dashboard</span>
        </Link>

        <Link
          to="/admin/products"
          className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all flex items-center space-x-3"
        >
          <Package className="w-5 h-5 text-blue-600" />
          <span className="font-medium text-gray-900">Products</span>
        </Link>

        <Link
          to="/admin/products/new"
          className="bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition-all flex items-center space-x-3"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Add Product</span>
        </Link>
      </div>

      <Outlet />
    </div>
  );
}
