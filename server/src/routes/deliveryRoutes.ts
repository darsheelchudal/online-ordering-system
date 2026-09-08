import express, {type Router} from "express";
import {loginDeliveryPersonController} from "../controller/deliveryPersonController.js";

const router: Router = express.Router();

router.post("/login", loginDeliveryPersonController);

export default router;