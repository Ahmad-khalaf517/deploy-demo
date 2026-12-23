import { useQuery } from "@tanstack/react-query";
import { useShallow } from "zustand/react/shallow";
import { productsQuery } from "../queries";
import { useCartStore } from "../store/cartStore";

export default function CartPanel() {
  // Zustand: which ids did the user pick? useShallow is needed for an object selector.
  const { productIds, removeItem, clear } = useCartStore(
    useShallow((s) => ({
      productIds: s.productIds,
      removeItem: s.removeItem,
      clear: s.clear,
    })),
  );
  // Query: all products. On the "All" list this is a cache hit, with no second request.
  const { data: products = [] } = useQuery(productsQuery());

  // Join the two. Lines and total are calculated on render, never stored.
  const lines = products
    ?.filter((p) => productIds.includes(p.id))
    .map((product) => ({
      product,
      qty: productIds.filter((id) => id === product.id).length,
    }));
  const total = lines?.reduce(
    (sum, line) => sum + line.product.price * line.qty,
    0,
  );

  return (
    <aside className="cart">
      <h2>Cart</h2>
      {!lines?.length ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {lines?.map(({ product, qty }) => (
            <div className="row between" key={product.id}>
              <span>
                {product.name} × {qty}
              </span>
              <span>${(product.price * qty).toFixed(2)}</span>
              <button onClick={() => removeItem(product.id)}>Remove</button>
            </div>
          ))}
          <p>
            <strong>Total: ${total.toFixed(2)}</strong>
          </p>
          <button onClick={clear}>Clear</button>
        </>
      )}
    </aside>
  );
}
