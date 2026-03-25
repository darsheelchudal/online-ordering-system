import app from "./src/app.js";
import dotenv from "dotenv";
import { pool } from "./src/config/dbConnection.js";

dotenv.config();

const PORT = process.env.APP_PORT;

pool.on("connect",() => {
  console.log("Successfully connected to PostgreSQL. ");
});

app.listen(PORT, () => {
  console.log(`Server is listening at PORT : ${PORT}`);
});
