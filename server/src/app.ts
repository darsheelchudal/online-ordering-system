import express from "express";
import cors from "cors";
import {type Express} from "express";
import categoryRoutes from "./routes/categoryRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import deliveryPersonRoutes from "./routes/deliveryPersonRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import ordersRoutes from "./routes/ordersRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import path from "path";


const app: Express = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")))


app.use("/api/category", categoryRoutes);
app.use("/api/supplier", supplierRoutes);
app.use("/api/product", productRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/deliveryPerson", deliveryPersonRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", paymentRoutes);

export default app;
