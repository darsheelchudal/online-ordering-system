import express from "express";
import { type Express } from "express";
import categoryRoutes from "./routes/categoryRoutes.js";

const app: Express = express();

app.use(express.json());
app.use("/api/categories", categoryRoutes);

export default app;
