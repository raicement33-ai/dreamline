import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  console.warn('[db] DATABASE_URL not configured, using in-memory fallback')
}

// Create postgres client
const client = connectionString ? postgres(connectionString, { prepare: false }) : null

// Create drizzle instance
export const db = client ? drizzle(client, { schema }) : null

export function isDbConnected() {
  return !!client
}
