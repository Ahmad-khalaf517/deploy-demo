import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { productQuery, useDeleteProduct } from '../queries'
import { useCartStore } from '../store/cartStore'

export default function ProductDetail() {
  // The route is /products/:id, so id is always present here.
  const { id } = useParams() as { id: string }
  const navigate = useNavigate()
  const { data: product, error: loadError } = useQuery(productQuery(id))
  const deleteProduct = useDeleteProduct()
  const addItem = useCartStore((s) => s.addItem)

  function remove() {
    if (!window.confirm('Delete this product?')) return
    deleteProduct.mutate(id, { onSuccess: () => navigate('/') })
  }

  const error = loadError ?? deleteProduct.error
  if (error) {
    return (
      <p className="error">
        {error.message} <Link to="/">Back to products</Link>
      </p>
    )
  }
  if (!product) return <p>Loading…</p>

  return (
    <article>
      <p><Link to="/">← All products</Link></p>
      <h1>{product.name}</h1>
      <p>Category: {product.category}</p>
      <p>Price: ${product.price.toFixed(2)}</p>
      <p>Stock: {product.stock === 0 ? 'out of stock' : product.stock}</p>
      <div className="row">
        <button onClick={() => addItem(product.id)} disabled={product.stock === 0}>Add to cart</button>
        <button className="danger" onClick={remove} disabled={deleteProduct.isPending}>Delete product</button>
      </div>
    </article>
  )
}
