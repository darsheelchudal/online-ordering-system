import {createOrdersController, getAllOrdersController, getCustomerOrdersController, deleteOrderController, cancelCustomerOrderController, assignDeliveryPersonController, getDeliveryPersonsForOrderController, getDeliveryOrdersController, updateDeliveryOrderStatusController} from "../controller/ordersController.js";

import express, {type Router} from "express";
import {authenticateCustomer} from "../middleware/customerAuth.js";
import {authenticateAdmin} from "../middleware/adminAuth.js";
import {authenticateDeliveryPerson} from "../middleware/deliveryAuth.js";

const router: Router = express.Router();

router.post("/", authenticateCustomer, createOrdersController);
router.get("/mine", authenticateCustomer, getCustomerOrdersController);
router.patch("/:id/cancel", authenticateCustomer, cancelCustomerOrderController);
router.get("/", authenticateAdmin, getAllOrdersController);
router.get("/:id/delivery-persons", authenticateAdmin, getDeliveryPersonsForOrderController);
router.delete("/:id", authenticateAdmin, deleteOrderController);
router.patch("/:id/assign", authenticateAdmin, assignDeliveryPersonController);
router.get("/delivery/mine", authenticateDeliveryPerson, getDeliveryOrdersController);
router.patch("/:id/status", authenticateDeliveryPerson, updateDeliveryOrderStatusController);

export default router;