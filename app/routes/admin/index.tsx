import { useLoaderData } from 'react-router';
import type { Route } from './+types/index';
import { getSupabaseClient } from '~/lib/supabase';
import { Package, ShoppingCart, DollarSign } from 'lucide-react';
import '~/styles/admin-index.css';

export async function loader() {
  const supabase = getSupabaseClient();
  const [
    { count: productCount },
    { data: products },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('price, stock'),
  ]);

  const totalValue = products?.reduce((sum, p) => sum + (p.price * p.stock), 0) || 0;
  const totalStock = products?.reduce((sum, p) => sum + p.stock, 0) || 0;

  return {
    productCount: productCount || 0,
    totalValue,
    totalStock,
  };
}

export default function AdminIndex({ loaderData }: Route.ComponentProps) {
  const { productCount, totalValue, totalStock } = loaderData;

  return (
    <div className="admin-overview">
      <h2 className="admin-title">Overview</h2>

      <div className="admin-grid">
        <div className="admin-card">
          <div className="admin-card-header">
            <h3 className="admin-card-label">Total Products</h3>
            <Package className="admin-icon blue" />
          </div>
          <p className="admin-card-value">{productCount}</p>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h3 className="admin-card-label">Total Stock</h3>
            <ShoppingCart className="admin-icon green" />
          </div>
          <p className="admin-card-value">{totalStock}</p>
        </div>

        <div className="admin-card">
          <div className="admin-card-header">
            <h3 className="admin-card-label">Inventory Value</h3>
            <DollarSign className="admin-icon orange" />
          </div>
          <p className="admin-card-value">₹{totalValue.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
