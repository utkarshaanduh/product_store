import pg from "pg";
import dotenv from "dotenv"
dotenv.config()

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.POSTGRES_URI,
});

export async function connectDB() {
    try {
        await pool.connect();
        await pool.query(`
            CREATE TABLE IF NOT EXISTS products(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                price INTEGER NOT NULL,
                image VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("Database connected and products table created successfully.");
    } catch (error) {
        console.error("Failed to connect to the database.", error);
        process.exit(1); // Exit the process with an error code
    }
}

export default pool;