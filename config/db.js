import pg from 'pg'
import dotenv from 'dotenv'
import fs from "fs"
dotenv.config()
const { Pool } = pg

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'postgres',
    port: Number(process.env.DB_PORT) || 5432,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
}
const pool = new Pool(dbConfig)
if(!fs.existsSync('.env')){
    console.warn("Warning .env doesn't exist")
}
const testConnection = async () => {
    try {
        const client = await pool.connect()
        console.log('Database connected successfully')
        client.release()
    } catch (err) {
        console.error('Database connection failed:', err.message)
        return false
    }
}
export { pool, testConnection }