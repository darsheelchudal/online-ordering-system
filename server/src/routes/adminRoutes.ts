import {createAdminController, loginAdminController} from "../controller/adminController.js";
import express, {Router} from "express";

const router: Router = express.Router();

router.post("/register", createAdminController);
router.post("/login", loginAdminController);

export default router;

