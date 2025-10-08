import { Link } from 'react-router';
import { ShoppingBag, TrendingUp, Shield } from 'lucide-react';
import '../styles/home.css';

export default function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <h1>Welcome to ShopHub</h1>
        <p>
          Discover amazing products at unbeatable prices. Your one-stop shop for everything you need.
        </p>
        <Link to="/products" className="shop-button">
          <ShoppingBag className="w-5 h-5" />
          <span>Shop Now</span>
        </Link>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="feature-card">
          <div className="feature-icon" style={{ backgroundColor: '#bfdbfe' }}>
            <ShoppingBag className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="feature-title">Wide Selection</h3>
          <p className="feature-description">
            Browse thousands of products across multiple categories
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon" style={{ backgroundColor: '#bbf7d0' }}>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="feature-title">Best Prices</h3>
          <p className="feature-description">
            Competitive pricing with regular discounts and deals
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon" style={{ backgroundColor: '#fed7aa' }}>
            <Shield className="w-8 h-8 text-orange-600" />
          </div>
          <h3 className="feature-title">Secure Shopping</h3>
          <p className="feature-description">
            Shop with confidence with our secure checkout process
          </p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories">
        <h2>Featured Categories</h2>
        <div className="category-grid">
          {['Electronics', 'Fitness', 'Home', 'Accessories'].map((category) => (
            <Link key={category} to={`/products?category=${category}`} className="category-card">
              <p>{category}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
