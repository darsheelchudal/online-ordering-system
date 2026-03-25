import express from "express";
import { type Express } from "express";
import categoryRoutes from "./routes/categoryRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";

const app: Express = express();

app.use(express.json());

app.use("/api/category", categoryRoutes);
app.use("/api/supplier", supplierRoutes);

export default app;
