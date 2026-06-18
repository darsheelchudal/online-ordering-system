import {createAdminController, loginAdminController, googleLoginAdminController} from "../controller/adminController.js";
import express, {Router} from "express";

const router: Router = express.Router();

router.post("/register", createAdminController);
router.post("/login", loginAdminController);
router.post("/google-login", googleLoginAdminController);

export default router;

