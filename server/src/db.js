import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'travelmate',
  connectionLimit: 10,
})

export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params)
  return rows
}
