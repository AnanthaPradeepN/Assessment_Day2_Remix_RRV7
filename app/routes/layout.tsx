import { Link, Outlet, useNavigation } from 'react-router';
import { ShoppingCart, Store } from 'lucide-react';
import '../styles/layout.css';

export default function Layout() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-inner">
            <div className="navbar-left">
              <Link to="/" className="brand">
                <Store className="icon" />
                <span>ShopHub</span>
              </Link>

              <div className="nav-links">
                <Link to="/products" className="nav-link">Products</Link>
                <Link to="/orders" className="nav-link">My Orders</Link>
                <Link to="/admin" className="nav-link">Admin</Link>
              </div>
            </div>

            <div className="navbar-right">
              <Link to="/cart" className="cart-link">
                <ShoppingCart className="icon-sm" />
                <span>Cart</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {isNavigating && <div className="loading-bar"></div>}

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-container">
          <p>ShopHub - Your Premier E-commerce Destination</p>
        </div>
      </footer>
    </div>
  );
}
