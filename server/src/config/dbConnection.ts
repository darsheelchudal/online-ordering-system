import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  user: "ims_user",
  host: "localhost",
  database: "ims_db",
  password: "darsheel",
  port: 5432,
});

export { pool };
