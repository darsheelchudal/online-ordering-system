import express from "express"
import { getConnection } from "./config/dbConnection.js";

const app = express();

app.get("/", async (req, res) => {
  let connection = null;
  try {
    connection = await getConnection();

    const result = await connection.execute(
      `SELECT 'DB Connected Successfully' AS MESSAGE FROM DUAL`,
    );

    res.json({ result });
  } catch (err) {
    res.status(500).send("DB Error");
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.listen(8000, () => {
  console.log("Server is running at PORT : 8000");
});
