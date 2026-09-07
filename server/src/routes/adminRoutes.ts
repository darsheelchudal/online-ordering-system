import {createAdminController, loginAdminController, googleLoginAdminController, getDashboardMetricsController, seedDatabaseController} from "../controller/adminController.js";
import express, {Router} from "express";

const router: Router = express.Router();

router.post("/register", createAdminController);
router.post("/login", loginAdminController);
router.post("/google-login", googleLoginAdminController);
router.get("/metrics", getDashboardMetricsController);
router.post("/seed", seedDatabaseController);

export default router;

