import {createOrdersController} from "../controller/ordersController.js";

import express, {type Router} from "express";
import {authenticateCustomer} from "../middleware/customerAuth.js";

const router: Router = express.Router();

router.post("/", authenticateCustomer, createOrdersController);

export default router;