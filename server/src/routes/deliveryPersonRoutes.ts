import {
    createDeliveryPersonController,
    deleteDeliveryPersonController,
    getAllDeliveryPersonController,
    getDeliveryPersonByIdController,
    updateDeliveryPersonController,
    updateLocationController,
    loginDeliveryPersonController
} from "../controller/deliveryPersonController.js"
import express, {Router} from "express";

const router: Router = express.Router();

router.get("", getAllDeliveryPersonController);
router.get("/:id", getDeliveryPersonByIdController);
router.post("/login", loginDeliveryPersonController);
router.post("", createDeliveryPersonController);
router.put("/:id", updateDeliveryPersonController);
router.put("/:id/location", updateLocationController);
router.delete("/:id", deleteDeliveryPersonController);

export default router;