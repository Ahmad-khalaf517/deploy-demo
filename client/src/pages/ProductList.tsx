import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import AddProductForm from '../components/AddProductForm'
import { healthQuery, productsQuery } from '../queries'
import { useCartStore } from '../store/cartStore'
import { useFilterStore } from '../store/filterStore'

export default function ProductList() {
  const category = useFilterStore((s) => s.category)
  const setCategory = useFilterStore((s) => s.setCategory)
  const addItem = useCartStore((s) => s.addItem)

  // No useState or useEffect for requests: useQuery gives us data and status.
  const { data: products, isPending, error } = useQuery(productsQuery(category))
  const health = useQuery(healthQuery)

  return (
    <>
      <div className="row between">
        <h1>Products - <span style={{ color: 'green' }}>Staging</span></h1>
        <span className={health.isSuccess ? 'pill ok' : 'pill bad'}>
          API {health.isPending ? 'checking…' : health.isSuccess ? 'connected' : 'unreachable'}
        </span>
      </div>

      <div className="row">
        <label>
          Category{' '}
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            <option value="stationery">Stationery</option>
            <option value="home">Home</option>
            <option value="audio">Audio</option>
          </select>
        </label>
      </div>

      {error && <p className="error">{error.message}</p>}
      {isPending && <p>Loading…</p>}
      {products && (
        <table>
          <thead>
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/products/${p.id}`}>{p.name}</Link></td>
                <td>{p.category}</td>
                <td>${p.price.toFixed(2)}</td>
                <td>{p.stock === 0 ? 'out of stock' : p.stock}</td>
                <td>
                  <button onClick={() => addItem(p.id)} disabled={p.stock === 0}>Add to cart</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Add a product</h2>
      <AddProductForm />
    </>
  )
}
