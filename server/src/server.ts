import express from "express";
import { pool } from "./config/dbConnection.js";

const app = express();

app.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
    console.log("Database Error:", err);
    res.status(500).json({
      error: "Internal Server Error. ",
      details: (err as Error).message,
    });
  }
});

app.listen(8000, () => {
  console.log("Server is running at PORT : 8000");
});
