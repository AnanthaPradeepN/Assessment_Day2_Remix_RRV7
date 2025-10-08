import { redirect, useLoaderData, Form, Link, useNavigation } from 'react-router';
import type { Route } from './+types/cart';
import { getSupabaseClient, type CartItem } from '~/lib/supabase';
import { Trash2, ShoppingBag } from 'lucide-react';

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
      <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
        <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 text-lg mb-4">Please sign in to view your cart</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
        <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 text-lg mb-4">Your cart is empty</p>
        <Link
          to="/products"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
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
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center space-x-6">
                <img
                  src={item.product.image_url}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />

                <div className="flex-1">
                  <Link
                    to={`/products/${item.product.id}`}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-gray-600 mt-1">${item.product.price.toFixed(2)} each</p>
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
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                      className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </Form>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between text-xl font-bold text-gray-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full bg-blue-600 text-white px-6 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <span>Proceed to Checkout</span>
            </Link>

            <Link
              to="/products"
              className="w-full mt-3 block text-center text-blue-600 hover:text-blue-700 font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
