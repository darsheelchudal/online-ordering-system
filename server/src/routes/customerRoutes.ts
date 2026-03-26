import {registerCustomerController, loginCustomerController} from "../controller/customerController.js"
import express, {type Router} from "express";

const router: Router = express.Router();

router.post("/register", registerCustomerController);
router.post("/login", loginCustomerController);

export default router;