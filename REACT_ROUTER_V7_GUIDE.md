# React Router v7 Framework Mode - E-commerce Application Guide

This project demonstrates a complete e-commerce application built with React Router v7 in framework mode, similar to Remix. It includes full CRUD operations, loaders, actions, and routing configuration.

## Architecture Overview

React Router v7 framework mode brings the powerful data-loading patterns from Remix directly to React Router. This means you can:
- Define loaders to fetch data before rendering
- Use actions to handle form submissions and mutations
- Configure routes declaratively in a single file
- Get automatic code-splitting per route
- Handle navigation states seamlessly

## Project Structure

```
project/
├── app/                          # Main application directory
│   ├── routes.ts                 # Route configuration file
│   ├── root.tsx                  # Root layout component
│   ├── index.css                 # Global styles
│   ├── lib/
│   │   └── supabase.ts          # Supabase client and types
│   └── routes/                   # Route modules
│       ├── layout.tsx            # Main layout
│       ├── home.tsx              # Home page
│       ├── products/
│       │   ├── index.tsx         # Product listing (with loader)
│       │   └── detail.tsx        # Product detail (with loader & action)
│       ├── cart.tsx              # Shopping cart (with loader & actions)
│       ├── checkout.tsx          # Checkout (with loader & action)
│       ├── orders/
│       │   ├── index.tsx         # Order history (with loader)
│       │   └── detail.tsx        # Order details (with loader)
│       └── admin/
│           ├── layout.tsx        # Admin layout
│           ├── index.tsx         # Admin dashboard (with loader)
│           └── products/
│               ├── index.tsx     # Manage products (with loader & action)
│               ├── new.tsx       # Create product (with action)
│               └── edit.tsx      # Edit product (with loader & action)
├── react-router.config.ts        # React Router configuration
└── vite.config.ts                # Vite configuration
```

## Key Concepts

### 1. Route Configuration (`app/routes.ts`)

The route configuration file is the heart of React Router v7. It defines all routes declaratively:

```typescript
import { type RouteConfig, index, route, layout, prefix } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("products", "routes/products/index.tsx"),
    route("products/:productId", "routes/products/detail.tsx"),
    // ... more routes
  ]),
] satisfies RouteConfig;
```

**Key functions:**
- `layout()`: Wraps child routes with a layout component
- `index()`: Defines the default route for a path
- `route(path, file)`: Creates a route at the specified path
- `prefix(path, routes)`: Adds a path prefix to multiple routes

### 2. Loaders

Loaders fetch data before a route renders. They run on the server (or before navigation in SPA mode).

**Example from `app/routes/products/index.tsx`:**

```typescript
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const category = url.searchParams.get('category');

  let query = supabase.from('products').select('*');

  if (category) {
    query = query.eq('category', category);
  }

  const { data: products, error } = await query;

  if (error) {
    throw new Response('Failed to load products', { status: 500 });
  }

  return { products: products || [] };
}
```

**Using loader data in component:**

```typescript
export default function ProductsIndex({ loaderData }: Route.ComponentProps) {
  const { products } = loaderData;

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

**Key points:**
- Loaders receive `request` and `params` arguments
- Return data directly - React Router handles serialization
- Throw `Response` objects to trigger error boundaries
- Data is automatically revalidated after actions

### 3. Actions

Actions handle form submissions and data mutations. They're the write counterpart to loaders (read).

**Example from `app/routes/products/detail.tsx`:**

```typescript
export async function action({ request, params }: Route.ActionArgs) {
  const formData = await request.formData();
  const quantity = parseInt(formData.get('quantity') as string) || 1;

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to add items to cart' };
  }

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

  return redirect('/cart');
}
```

**Using actions in forms:**

```typescript
<Form method="post">
  <input type="number" name="quantity" defaultValue="1" />
  <button type="submit">Add to Cart</button>
</Form>
```

**Key points:**
- Actions receive `request` and `params` arguments
- Use `formData` to get form values
- Return data for error messages or validation
- Use `redirect()` to navigate after successful mutation
- Automatically revalidates all loaders on the page

### 4. Navigation Components

React Router provides components for client-side navigation:

**Link Component:**
```typescript
import { Link } from 'react-router';

<Link to="/products">Browse Products</Link>
<Link to={`/products/${product.id}`}>View Details</Link>
```

**Form Component:**
```typescript
import { Form } from 'react-router';

<Form method="post">
  <input name="name" />
  <button type="submit">Submit</button>
</Form>
```

**useNavigation Hook:**
```typescript
import { useNavigation } from 'react-router';

const navigation = useNavigation();
const isSubmitting = navigation.state === 'submitting';
const isNavigating = navigation.state !== 'idle';
```

### 5. Route Parameters and Search Params

**Dynamic Route Parameters:**

In `app/routes.ts`:
```typescript
route("products/:productId", "routes/products/detail.tsx")
```

In the route component:
```typescript
export async function loader({ params }: Route.LoaderArgs) {
  const productId = params.productId;
  // fetch product by ID
}
```

**Search Parameters:**

```typescript
import { useSearchParams } from 'react-router';

const [searchParams] = useSearchParams();
const category = searchParams.get('category');
```

### 6. Layouts

Layouts wrap multiple routes with shared UI (navigation, footer, etc).

**Example from `app/routes/layout.tsx`:**

```typescript
import { Outlet } from 'react-router';

export default function Layout() {
  return (
    <div>
      <nav>{/* Navigation */}</nav>
      <main>
        <Outlet /> {/* Child routes render here */}
      </main>
      <footer>{/* Footer */}</footer>
    </div>
  );
}
```

**Nested Layouts:**

```typescript
layout("routes/admin/layout.tsx", [
  index("routes/admin/index.tsx"),
  route("products", "routes/admin/products/index.tsx"),
])
```

## Complete CRUD Example: Admin Products

### List (Read)
**File: `app/routes/admin/products/index.tsx`**

```typescript
// Loader fetches all products
export async function loader() {
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  return { products: products || [] };
}

// Action handles delete operations
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get('intent');
  const productId = formData.get('productId');

  if (intent === 'delete' && productId) {
    await supabase.from('products').delete().eq('id', productId);
    return { success: true };
  }

  return { error: 'Invalid action' };
}

// Component displays products and delete buttons
export default function AdminProducts({ loaderData }: Route.ComponentProps) {
  const { products } = loaderData;

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <Form method="post">
            <input type="hidden" name="intent" value="delete" />
            <input type="hidden" name="productId" value={product.id} />
            <button type="submit">Delete</button>
          </Form>
        </div>
      ))}
    </div>
  );
}
```

### Create
**File: `app/routes/admin/products/new.tsx`**

```typescript
// No loader needed - just a form

// Action handles product creation
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  const product = {
    name: formData.get('name') as string,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string),
    // ... more fields
  };

  const { error } = await supabase.from('products').insert(product);

  if (error) {
    return { error: 'Failed to create product' };
  }

  return redirect('/admin/products');
}

export default function NewProduct({ actionData }: Route.ComponentProps) {
  return (
    <Form method="post">
      <input name="name" required />
      <input name="price" type="number" required />
      <button type="submit">Create Product</button>
      {actionData?.error && <p>{actionData.error}</p>}
    </Form>
  );
}
```

### Update
**File: `app/routes/admin/products/edit.tsx`**

```typescript
// Loader fetches the product to edit
export async function loader({ params }: Route.LoaderArgs) {
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', params.productId)
    .maybeSingle();

  if (!product) {
    throw new Response('Product not found', { status: 404 });
  }

  return { product };
}

// Action handles updates
export async function action({ request, params }: Route.ActionArgs) {
  const formData = await request.formData();

  const updates = {
    name: formData.get('name') as string,
    price: parseFloat(formData.get('price') as string),
    // ... more fields
  };

  await supabase
    .from('products')
    .update(updates)
    .eq('id', params.productId);

  return redirect('/admin/products');
}

export default function EditProduct({ loaderData }: Route.ComponentProps) {
  const { product } = loaderData;

  return (
    <Form method="post">
      <input name="name" defaultValue={product.name} />
      <input name="price" defaultValue={product.price} />
      <button type="submit">Update Product</button>
    </Form>
  );
}
```

### Delete
Delete is typically handled in the list view (see List example above).

## Data Flow

1. **User navigates** to a route (e.g., `/products`)
2. **Loader runs** - fetches data from database
3. **Component renders** - receives data via `loaderData`
4. **User submits form** - triggers action
5. **Action runs** - mutates data in database
6. **Loaders revalidate** - automatically refetch data
7. **Component re-renders** - with fresh data

## Navigation States

Track navigation state for loading indicators:

```typescript
import { useNavigation } from 'react-router';

const navigation = useNavigation();

// States: "idle" | "loading" | "submitting"
const isLoading = navigation.state === 'loading';
const isSubmitting = navigation.state === 'submitting';
```

## Error Handling

Throw Response objects to trigger error boundaries:

```typescript
export async function loader() {
  const { data, error } = await supabase.from('products').select('*');

  if (error) {
    throw new Response('Database error', { status: 500 });
  }

  if (!data) {
    throw new Response('Not found', { status: 404 });
  }

  return { data };
}
```

## Configuration Files

### `react-router.config.ts`
```typescript
export default {
  ssr: true,              // Enable server-side rendering
  appDirectory: 'app',    // App source directory
} satisfies Config;
```

### `vite.config.ts`
```typescript
import { reactRouter } from '@react-router/dev/vite';

export default defineConfig({
  plugins: [reactRouter()],
});
```

## Running the Application

```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Key Benefits

1. **Type-safe**: Full TypeScript support with typed loaders and actions
2. **Automatic code-splitting**: Each route is a separate chunk
3. **Data revalidation**: Loaders automatically refetch after actions
4. **Progressive enhancement**: Forms work without JavaScript
5. **Optimistic UI**: Easy to implement with navigation state
6. **SEO-friendly**: Server-side rendering support
7. **Developer experience**: Collocated data fetching with routes

## Comparison to Traditional React Patterns

| Traditional React | React Router v7 |
|------------------|-----------------|
| useEffect + fetch | loader function |
| useState for forms | Form component + action |
| Manual loading states | useNavigation hook |
| Client-side only | SSR support |
| Manual code-splitting | Automatic per route |
| Prop drilling | loaderData prop |

## Best Practices

1. **Loaders should be fast**: They block navigation
2. **Use redirects in actions**: Navigate after mutations
3. **Return error objects**: Don't throw for validation errors
4. **Leverage Form component**: Automatic pending states
5. **Use maybeSingle() for optional data**: Avoid errors for empty results
6. **Type your exports**: Use Route.LoaderArgs and Route.ActionArgs
7. **Keep actions focused**: One action per intent

## Database Integration

This app uses Supabase for database operations. Key points:

- **Row Level Security (RLS)**: Protects data at database level
- **Real-time subscriptions**: Can be added for live updates
- **Authentication**: Integrated with Supabase Auth
- **Type generation**: Supabase can generate TypeScript types

## Further Learning

- Official docs: https://reactrouter.com
- Remix docs (similar patterns): https://remix.run
- Supabase docs: https://supabase.com/docs
