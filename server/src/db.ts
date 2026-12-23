import pg from 'pg'

// Hosted databases (such as Render's external URL) need SSL.
// Local Docker does not. Set DB_SSL in the environment to choose.
const useSsl = process.env.DB_SSL === 'true'

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
})
