import app from "./src/app.js";
import dotenv from "dotenv";
import { pool } from "./src/config/dbConnection.js";
import {startDeliveryLocationSimulation} from "./src/service/deliveryLocationSimulation.js";

dotenv.config();

const PORT = process.env.APP_PORT;

const ensureDeliveryPersonSchema = async () => {
  await pool.query(`
    ALTER TABLE IF EXISTS deliveryperson ADD COLUMN IF NOT EXISTS email VARCHAR(255);
    ALTER TABLE IF EXISTS deliveryperson ADD COLUMN IF NOT EXISTS password VARCHAR(255);
    ALTER TABLE IF EXISTS deliveryperson ADD COLUMN IF NOT EXISTS current_lat NUMERIC(10,6);
    ALTER TABLE IF EXISTS deliveryperson ADD COLUMN IF NOT EXISTS current_lon NUMERIC(10,6);
  `);
};

pool.on("connect",() => {
  console.log("Successfully connected to PostgreSQL. ");
});

startDeliveryLocationSimulation();

ensureDeliveryPersonSchema()
  .then(() => app.listen(PORT, () => {
    console.log(`Server is listening at PORT : ${PORT}`);
  }))
  .catch((error) => {
    console.error("Unable to prepare delivery person schema:", error);
    process.exit(1);
  });
