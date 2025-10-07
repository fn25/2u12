import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()
const { Pool } = pg

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'start',
    port: process.env.DB_PORT || 5432,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
}
const pool = new Pool(dbConfig)
const testConnection = async () => {
    try {
        const client = await pool.connect()
        console.log('Database connected successfully')
        client.release()
    } catch (err) {
        console.error('Database connection failed:', err.message)
        process.exit(1)
    }
}
export { pool, testConnection }