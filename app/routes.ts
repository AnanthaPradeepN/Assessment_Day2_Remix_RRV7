import { type RouteConfig, index, route, layout, prefix } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("products", "routes/products/index.tsx"),
    route("products/:productId", "routes/products/detail.tsx"),
    route("cart", "routes/cart.tsx"),
    route("checkout", "routes/checkout.tsx"),
    route("orders", "routes/orders/index.tsx"),
    route("orders/:orderId", "routes/orders/detail.tsx"),

    ...prefix("admin", [
      layout("routes/admin/layout.tsx", [
        index("routes/admin/index.tsx"),
        route("products", "routes/admin/products/index.tsx"),
        route("products/new", "routes/admin/products/new.tsx"),
        route("products/:productId/edit", "routes/admin/products/edit.tsx"),
      ]),
    ]),
  ]),
] satisfies RouteConfig;
