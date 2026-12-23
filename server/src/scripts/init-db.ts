import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from '../db.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const sql = fs.readFileSync(path.join(here, '..', '..', 'sql', 'schema.sql'), 'utf8')

try {
  await pool.query(sql)
  console.log('Database ready: products table and seed data')
} catch (err) {
  console.error('Database init failed:', err instanceof Error ? err.message : err)
  process.exitCode = 1
} finally {
  await pool.end()
}
