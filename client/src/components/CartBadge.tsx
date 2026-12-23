import { useCartStore } from '../store/cartStore'

export default function CartBadge() {
  // Select only the number: this re-renders only when the count changes.
  const count = useCartStore((s) => s.productIds.length)
  return <span className="pill">Cart ({count})</span>
}
