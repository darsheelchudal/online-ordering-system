import pg from "pg";
import dotenv from "dotenv";
const { Pool } = pg;

dotenv.config();

const pool = new Pool({
  user: process.env.USER,
  host: process.env.HOST,
  database: process.env.DATABASE,
  password: process.env.PASSWORD,
  port: Number(process.env.PORT),
});

pool.on("connect", () => {
  console.log(`Connected to PostgreSQL`);
});

export { pool };
