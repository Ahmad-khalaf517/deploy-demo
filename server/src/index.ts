import 'dotenv/config'
import { createApp } from './app.js'
import { pool } from './db.js'

const PORT = process.env.PORT || 5000
const app = createApp()

const server = app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`)
})

// Close cleanly when Render stops or restarts the service.
function shutdown(signal: NodeJS.Signals) {
  console.log(`${signal} received, closing server`)
  server.close(() => {
    pool.end().finally(() => process.exit(0))
  })
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
