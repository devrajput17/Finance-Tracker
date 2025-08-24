import pkg from 'pg';
import { env } from './env.js';
const { Pool } = pkg;

export const pool = new Pool({
  host: env.pg.host,
  port: env.pg.port,
  database: env.pg.database,
  user: env.pg.user,
  password: env.pg.password,
  max: 10,
  idleTimeoutMillis: 30000,
});

// Simple helper for transactions
export async function withClient(fn) {
  const client = await pool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}
