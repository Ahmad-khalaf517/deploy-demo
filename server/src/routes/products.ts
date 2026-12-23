import { Router } from 'express'
import { pool } from '../db.js'
import type { NewProduct, Product, ProductRow } from '../types.js'

export const productsRouter = Router()

const isId = (value: string) => /^\d+$/.test(value)

// NUMERIC columns come back from PostgreSQL as strings. Convert them for JSON.
const toProduct = (row: ProductRow): Product => ({ ...row, price: Number(row.price) })

// The request body is untrusted, so every field is unknown until checked.
function validate(body: Partial<Record<keyof NewProduct, unknown>>) {
  const errors: Partial<Record<keyof NewProduct, string>> = {}

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) errors.name = 'name is required'
  else if (name.length > 60) errors.name = 'name must be 60 characters or fewer'

  const price = Number(body.price)
  if (body.price == null || body.price === '' || Number.isNaN(price)) {
    errors.price = 'price must be a number'
  } else if (price < 0) {
    errors.price = 'price must be 0 or more'
  }

  const stock = body.stock == null || body.stock === '' ? 0 : Number(body.stock)
  if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = 'stock must be a whole number, 0 or more'
  }

  const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'home'

  const value: NewProduct = { name, price, stock, category }
  return { errors, value }
}

// GET /api/products?category=home
productsRouter.get('/', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : null
  const { rows } = await pool.query<ProductRow>(
    `SELECT id, name, price, category, stock
       FROM products
      WHERE ($1::text IS NULL OR category = $1)
      ORDER BY id`,
    [category]
  )
  res.json(rows.map(toProduct))
})

// GET /api/products/:id
productsRouter.get<{ id: string }>('/:id', async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(400).json({ error: 'Bad id' })
    return
  }
  const { rows } = await pool.query<ProductRow>(
    'SELECT id, name, price, category, stock FROM products WHERE id = $1',
    [req.params.id]
  )
  if (!rows[0]) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(toProduct(rows[0]))
})

// POST /api/products
productsRouter.post('/', async (req, res) => {
  const { errors, value } = validate(req.body ?? {})
  if (Object.keys(errors).length) {
    res.status(400).json({ error: 'Validation failed', errors })
    return
  }
  const { rows } = await pool.query<ProductRow>(
    `INSERT INTO products (name, price, category, stock)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, price, category, stock`,
    [value.name, value.price, value.category, value.stock]
  )
  res.status(201).json(toProduct(rows[0]))
})

// DELETE /api/products/:id
productsRouter.delete<{ id: string }>('/:id', async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(400).json({ error: 'Bad id' })
    return
  }
  const result = await pool.query('DELETE FROM products WHERE id = $1', [req.params.id])
  if (result.rowCount === 0) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.status(204).end()
})
