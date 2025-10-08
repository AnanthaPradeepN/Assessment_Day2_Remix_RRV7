import { useLoaderData } from 'react-router';
import type { Route } from './+types/index';
import { getSupabaseClient } from '~/lib/supabase';
import { Package, ShoppingCart, DollarSign } from 'lucide-react';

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
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Overview</h2>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-medium">Total Products</h3>
            <Package className="w-8 h-8 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{productCount}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-medium">Total Stock</h3>
            <ShoppingCart className="w-8 h-8 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{totalStock}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 font-medium">Inventory Value</h3>
            <DollarSign className="w-8 h-8 text-orange-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">${totalValue.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
