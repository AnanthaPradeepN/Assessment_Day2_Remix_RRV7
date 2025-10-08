import { Link, useLoaderData, useSearchParams } from 'react-router';
import type { Route } from './+types/index';
import { getSupabaseClient, type Product } from '~/lib/supabase';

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
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-gray-900">Products</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/products"
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            !selectedCategory
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          All
        </Link>
        {categories.map((category) => (
          <Link
            key={category}
            to={`/products?category=${category}`}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {category}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-600 text-lg">No products found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product: Product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all transform hover:scale-105"
            >
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
                  {product.name}
                </h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-blue-600">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500">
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
