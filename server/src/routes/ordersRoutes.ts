import {createOrdersController} from "../controller/ordersController.js";
import express, {type Router} from "express";

const router: Router = express.Router();

router.post("/", createOrdersController)

export default router;