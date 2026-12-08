import mysql, { Pool } from 'mysql2/promise';
import { env } from './env.ts';

let pool: Pool | null = null;
let mysqlAvailable: boolean | null = null;
let lastCheckedAt = 0;

export async function getMysqlPool(): Promise<Pool | null> {
  const now = Date.now();
  if (mysqlAvailable === false && now - lastCheckedAt < 15000) {
    return null;
  }

  if (!pool) {
    pool = mysql.createPool({
      host: env.dbHost,
      port: env.dbPort,
      user: env.dbUser,
      password: env.dbPassword,
      database: env.dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 2500,
    });
  }

  if (mysqlAvailable !== true) {
    try {
      lastCheckedAt = now;
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      mysqlAvailable = true;
    } catch {
      mysqlAvailable = false;
      return null;
    }
  }

  return pool;
}

export async function isMysqlConnected(): Promise<boolean> {
  const p = await getMysqlPool();
  return p !== null;
}
