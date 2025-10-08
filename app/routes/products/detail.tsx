import { redirect, useLoaderData, Form, useNavigation } from 'react-router';
import type { Route } from './+types/detail';
import {  getSupabaseClient, type Product } from '~/lib/supabase';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import'~/styles/product-detail.css';

export async function loader({ params }: Route.LoaderArgs) {
  const supabase = getSupabaseClient();
  const { data: product, error } = await supabase
  .from('products')
  .select('*')
  .eq('id', params.productId)
  .maybeSingle();

  console.log('Product ID:', params.productId);
  console.log('Product Data:', product);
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
    <div className="product-detail-page">
      <Link to="/products" className="back-link">
        <ArrowLeft className="icon-sm" />
        <span>Back to Products</span>
      </Link>

      <div className="product-card">
        <div>
          <img src={product.image_url} alt={product.name} className="product-image" />
        </div>

        <div className="product-info">
          <span className="product-category">{product.category}</span>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-description">{product.description}</p>

          <div className="product-meta">
            <div className="product-price">₹{product.price.toFixed(2)}</div>
            <div className="product-stock">
              <span>Stock:</span>
              <span className={product.stock > 0 ? 'stock-available' : 'stock-unavailable'}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>
          </div>

          {actionData?.error && <div className="error-message">{actionData.error}</div>}

          <Form method="post" className="product-form">
            <div>
              <label htmlFor="quantity">Quantity</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                min="1"
                max={product.stock}
                defaultValue="1"
                disabled={product.stock === 0}
              />
            </div>

            <button
              type="submit"
              disabled={product.stock === 0 || isAdding}
              className="submit-button"
            >
              <ShoppingCart className="icon-sm" />
              <span>{isAdding ? 'Adding to Cart...' : 'Add to Cart'}</span>
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
}