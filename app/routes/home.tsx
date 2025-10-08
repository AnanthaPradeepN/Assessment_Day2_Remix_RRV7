import { Link } from 'react-router';
import { ShoppingBag, TrendingUp, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="text-center py-20 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl text-white">
        <h1 className="text-5xl font-bold mb-6">Welcome to ShopHub</h1>
        <p className="text-xl mb-8 text-blue-50 max-w-2xl mx-auto">
          Discover amazing products at unbeatable prices. Your one-stop shop for everything you need.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-all transform hover:scale-105"
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Shop Now</span>
        </Link>
      </section>

      <section className="grid md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Wide Selection</h3>
          <p className="text-gray-600">
            Browse thousands of products across multiple categories
          </p>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Best Prices</h3>
          <p className="text-gray-600">
            Competitive pricing with regular discounts and deals
          </p>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
          <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-orange-600" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">Secure Shopping</h3>
          <p className="text-gray-600">
            Shop with confidence with our secure checkout process
          </p>
        </div>
      </section>

      <section className="bg-white p-12 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-900">Featured Categories</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {['Electronics', 'Fitness', 'Home', 'Accessories'].map((category) => (
            <Link
              key={category}
              to={`/products?category=${category}`}
              className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg text-center hover:shadow-lg transition-all transform hover:scale-105 border border-gray-200"
            >
              <p className="text-lg font-semibold text-gray-900">{category}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
