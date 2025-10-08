import { redirect, useLoaderData, Form, useNavigation } from 'react-router';
import type { Route } from './+types/detail';
import {  getSupabaseClient, type Product } from '~/lib/supabase';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

export async function loader({ params }: Route.LoaderArgs) {
  const supabase = getSupabaseClient();
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', params.productId)
    .maybeSingle();

  if (error || !product) {
    throw new Response('Product not found', { status: 404 });
  }

  return { product };
}

export async function action({ request, params }: Route.ActionArgs) {
  const supabase = getSupabaseClient();
  const formData = await request.formData();
  const quantity = parseInt(formData.get('quantity') as string) || 1;

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to add items to cart' };
  }

  const { data: existingItem } = await supabase
    .from('cart_items')
    .select('*')
    .eq('user_id', user.id)
    .eq('product_id', params.productId)
    .maybeSingle();

  if (existingItem) {
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: existingItem.quantity + quantity })
      .eq('id', existingItem.id);

    if (error) {
      return { error: 'Failed to update cart' };
    }
  } else {
    const { error } = await supabase
      .from('cart_items')
      .insert({
        user_id: user.id,
        product_id: params.productId,
        quantity,
      });

    if (error) {
      return { error: 'Failed to add to cart' };
    }
  }

  return redirect('/cart');
}

export default function ProductDetail({ loaderData, actionData }: Route.ComponentProps) {
  const { product } = loaderData;
  const navigation = useNavigation();
  const isAdding = navigation.state === 'submitting';

  return (
    <div className="space-y-8">
      <Link
        to="/products"
        className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Products</span>
      </Link>

      <div className="grid md:grid-cols-2 gap-12 bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div>
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-96 object-cover rounded-lg"
          />
        </div>

        <div className="space-y-6">
          <div>
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-3">
              {product.category}
            </span>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>
            <p className="text-gray-600 text-lg leading-relaxed">{product.description}</p>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-baseline space-x-3 mb-4">
              <span className="text-4xl font-bold text-blue-600">
                ${product.price.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center space-x-2 mb-6">
              <span className="text-gray-700 font-medium">Stock:</span>
              <span className={`font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>

            {actionData?.error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {actionData.error}
              </div>
            )}

            <Form method="post" className="space-y-4">
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  min="1"
                  max={product.stock}
                  defaultValue="1"
                  disabled={product.stock === 0}
                  className="w-24 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                />
              </div>

              <button
                type="submit"
                disabled={product.stock === 0 || isAdding}
                className="w-full bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>{isAdding ? 'Adding to Cart...' : 'Add to Cart'}</span>
              </button>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
