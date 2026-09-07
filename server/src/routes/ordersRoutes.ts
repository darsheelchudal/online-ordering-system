import {createOrdersController, getAllOrdersController, getCustomerOrdersController, assignDeliveryPersonController} from "../controller/ordersController.js";

import express, {type Router} from "express";
import {authenticateCustomer} from "../middleware/customerAuth.js";
import {authenticateAdmin} from "../middleware/adminAuth.js";

const router: Router = express.Router();

router.post("/", authenticateCustomer, createOrdersController);
router.get("/mine", authenticateCustomer, getCustomerOrdersController);
router.get("/", authenticateAdmin, getAllOrdersController);
router.patch("/:id/assign", authenticateAdmin, assignDeliveryPersonController);

export default router;