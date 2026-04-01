import express, {type Router} from "express";
import {processPaymentController} from "../controller/paymentController.js";
import {authenticateCustomer} from "../middleware/customerAuth.js";

const router: Router = express.Router();

router.post("/", authenticateCustomer, processPaymentController);

export default router;