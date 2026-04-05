import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new pg.Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "pdf_analyzer",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
});

// Initialize the database table if it doesn't exist
export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS chat_history (
      id SERIAL PRIMARY KEY,
      user_input TEXT NOT NULL,
      ai_response TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log("Database initialized.");
}

// Save a new Q&A entry
export async function saveMessage(userInput, aiResponse) {
  const result = await pool.query(
    "INSERT INTO chat_history (user_input, ai_response) VALUES ($1, $2) RETURNING *",
    [userInput, aiResponse]
  );
  return result.rows[0];
}

// Retrieve all chat history ordered oldest-first
export async function getHistory() {
  const result = await pool.query(
    "SELECT * FROM chat_history ORDER BY created_at ASC"
  );
  return result.rows;
}

// Clear all history
export async function clearHistory() {
  await pool.query("DELETE FROM chat_history");
}

export default pool;
