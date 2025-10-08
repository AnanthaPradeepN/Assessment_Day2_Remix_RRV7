import { redirect, useLoaderData, Form, Link, useNavigation } from 'react-router';
import type { Route } from './+types/cart';
import { getSupabaseClient, type CartItem } from '~/lib/supabase';
import { Trash2, ShoppingBag } from 'lucide-react';
import '~/styles/cart.css';

export async function loader() {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { cartItems: [], total: 0, user: null };
  }

  const { data: cartItems, error } = await supabase
    .from('cart_items')
    .select(`
      *,
      product:products(*)
    `)
    .eq('user_id', user.id);

  if (error) {
    throw new Response('Failed to load cart', { status: 500 });
  }

  const total = cartItems?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  return { cartItems: cartItems || [], total, user };
}

export async function action({ request }: Route.ActionArgs) {
  const supabase = getSupabaseClient();
  const formData = await request.formData();
  const intent = formData.get('intent');
  const cartItemId = formData.get('cartItemId');

  if (intent === 'update' && cartItemId) {
    const quantity = parseInt(formData.get('quantity') as string);

    if (quantity < 1) {
      return { error: 'Quantity must be at least 1' };
    }

    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', cartItemId);

    if (error) {
      return { error: 'Failed to update cart' };
    }

    return { success: true };
  }

  if (intent === 'delete' && cartItemId) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId);

    if (error) {
      return { error: 'Failed to remove item' };
    }

    return { success: true };
  }

  return { error: 'Invalid action' };
}

export default function Cart({ loaderData, actionData }: Route.ComponentProps) {
  const { cartItems, total, user } = loaderData;
  const navigation = useNavigation();
  const isUpdating = navigation.state === 'submitting';

  if (!user) {
    return (
      <div className="cart-unauthenticated">
        <ShoppingBag />
        <p>Please sign in to view your cart</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <ShoppingBag />
        <p>Your cart is empty</p>
        <Link
          to="/products"
          className="btn-primary"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page space-y-8">
      <h1 className="text-4xl font-bold text-gray-900">Shopping Cart</h1>

      {actionData?.error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {actionData.error}
        </div>
      )}

      {actionData?.success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          Cart updated successfully
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item: CartItem & { product: any }) => (
            <div
              key={item.id}
              className="cart-item"
            >
              <img
                src={item.product.image_url}
                alt={item.product.name}
              />

              <div className="info">
                <Link
                  to={`/products/${item.product.id}`}
                >
                  {item.product.name}
                </Link>
                <p>${item.product.price.toFixed(2)} each</p>
              </div>

              <div className="flex items-center space-x-4">
                <Form method="post" className="flex items-center space-x-2">
                  <input type="hidden" name="intent" value="update" />
                  <input type="hidden" name="cartItemId" value={item.id} />
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    max={item.product.stock}
                    defaultValue={item.quantity}
                    onChange={(e) => e.currentTarget.form?.requestSubmit()}
                  />
                </Form>

                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                <Form method="post">
                  <input type="hidden" name="intent" value="delete" />
                  <input type="hidden" name="cartItemId" value={item.id} />
                  <button
                    type="submit"
                    disabled={isUpdating}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </Form>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <Link
              to="/checkout"
              className="btn-primary"
            >
              <span>Proceed to Checkout</span>
            </Link>

            <Link
              to="/products"
              className="btn-link"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
