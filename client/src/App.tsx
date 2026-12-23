import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import CartBadge from './components/CartBadge'
import CartPanel from './components/CartPanel'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'

export default function App() {
  return (
    <BrowserRouter>
      <header className="topbar">
        <Link to="/" className="brand">MyShop</Link>
        <CartBadge />
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
        <CartPanel />
      </main>
    </BrowserRouter>
  )
}
