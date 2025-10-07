import pg from 'pg'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const { Client } = pg
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const setupDatabase = async () => {
    try {
        const client = new Client({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            port: process.env.DB_PORT || 5432,
        });
    await client.connect();
        console.log('Connected to PostgreSQL')
        const dbName = process.env.DB_NAME || 'postgres'
        await client.query(`CREATE DATABASE ${dbName}`)
        console.log(`Database '${dbName}' created or already exists`)
        await client.end()
        const dbClient = new Client({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            database: dbName,
            port: process.env.DB_PORT || 5432,
        });
        await dbClient.connect()
        const sqlPath = path.join(__dirname, '../config/db.sql')
        const sqlContent = fs.readFileSync(sqlPath, 'utf8')
        const statements = sqlContent.split(';').filter(stmt => stmt.trim().length > 0)
        for (const i of statements) {
            if (i.trim()) {
                await dbClient.query(i)
            }
        }
        console.log('Database tables created successfully')
        await dbClient.end()
        console.log('Database setup completed')
        
    } catch (error) {
        if (error.code === '42P04') {
            console.log('Database already exists')
            const dbName = process.env.DB_NAME || 'start';
            const dbClient = new Client({
                host: process.env.DB_HOST || 'localhost',
                user: process.env.DB_USER || 'postgres',
                password: process.env.DB_PASSWORD || 'postgres',
                database: dbName,
                port: process.env.DB_PORT || 5432,
            });
        await dbClient.connect();
            const sqlPath = path.join(__dirname, '../config/db.sql')
            const sqlContent = fs.readFileSync(sqlPath, 'utf8')
            const statements = sqlContent.split(';').filter(stmt => stmt.trim().length > 0)
            for (const j of statements) {
                if (j.trim()) {
                    await dbClient.query(j)
                }
            }
            console.log('Database tables created successfully');
            await dbClient.end()
            console.log('Database setup completed!')
        } else {
            console.error('Database setup failed:', error.message)
            process.exit(1)
        }
    }
}
setupDatabase()
