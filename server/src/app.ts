import express, { type ErrorRequestHandler } from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { productsRouter } from './routes/products.js'

export function createApp() {
  const app = express()

  // CLIENT_URL must match the frontend origin exactly.
  // The trailing slash is removed so a stray "/" in the env var does not break CORS.
  const origins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean)

  app.use(cors({ origin: origins.length ? origins : false }))
  app.use(express.json({ limit: '100kb' }))

  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1')
      res.json({ ok: true, db: 'up' })
    } catch (err) {
      console.error('health: database check failed:', err instanceof Error ? err.message : err)
      res.status(503).json({ ok: false, db: 'down' })
    }
  })

  app.use('/api/products', productsRouter)

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' })
  })

  // Error handler: bad JSON gets 400, anything else gets 500 and a log line.
  // Express recognises an error handler by its four arguments, so keep _next.
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON body' })
      return
    }
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
  app.use(errorHandler)

  return app
}
