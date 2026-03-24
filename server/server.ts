import app from "./src/app.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.APP_PORT;

app.listen(PORT, () => {
  console.log(`Server is listening at PORT : ${PORT}`);
});
