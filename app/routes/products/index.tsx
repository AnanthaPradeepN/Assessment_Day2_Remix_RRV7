import { Link, useLoaderData, useSearchParams } from 'react-router';
import type { Route } from './+types/index';
import { getSupabaseClient, type Product } from '~/lib/supabase';
import '~/styles/products-index.css';

export async function loader({ request }: Route.LoaderArgs) {
  const supabase = getSupabaseClient();
  const url = new URL(request.url);
  const category = url.searchParams.get('category');

  let query = supabase.from('products').select('*').order('created_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
  }

  const { data: products, error } = await query;

  if (error) {
    throw new Response('Failed to load products', { status: 500 });
  }

  const { data: categories } = await supabase
    .from('products')
    .select('category')
    .order('category');

  const uniqueCategories = [...new Set(categories?.map(c => c.category) || [])];

  return { products: products || [], categories: uniqueCategories };
}

export default function ProductsIndex({ loaderData }: Route.ComponentProps) {
  const { products, categories } = loaderData;
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category');

  return (
    <div className="products-page">
      <div className="products-header">
        <h1 className="products-title">Products</h1>
      </div>

      <div className="category-filter">
        <Link to="/products" className={`category-button ${!selectedCategory ? 'active' : ''}`}>
          All
        </Link>
        {categories.map((category) => (
          <Link
            key={category}
            to={`/products?category=${category}`}
            className={`category-button ${selectedCategory === category ? 'active' : ''}`}
          >
            {category}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="no-products">
          <p>No products found</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product: Product) => (
            <Link key={product.id} to={`/products/${product.id}`} className="product-card">
              <img src={product.image_url} alt={product.name} className="product-thumb" />
              <div className="product-details">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-meta">
                  <span className="product-price">₹{product.price.toFixed(2)}</span>
                  <span className="product-stock">
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
