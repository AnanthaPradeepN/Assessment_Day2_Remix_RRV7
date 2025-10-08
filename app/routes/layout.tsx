import { Link, Outlet, useNavigation } from 'react-router';
import { ShoppingCart, Store, Package } from 'lucide-react';

export default function Layout() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link to="/" className="flex items-center space-x-2 text-gray-900 hover:text-blue-600 transition-colors">
                <Store className="w-6 h-6" />
                <span className="text-xl font-bold">ShopHub</span>
              </Link>

              <div className="hidden md:flex space-x-6">
                <Link
                  to="/products"
                  className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                >
                  Products
                </Link>
                <Link
                  to="/orders"
                  className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                >
                  My Orders
                </Link>
                <Link
                  to="/admin"
                  className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
                >
                  Admin
                </Link>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                to="/cart"
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="font-medium">Cart</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {isNavigating && (
        <div className="h-1 bg-blue-600 animate-pulse"></div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="text-sm">ShopHub - Your Premier E-commerce Destination</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
