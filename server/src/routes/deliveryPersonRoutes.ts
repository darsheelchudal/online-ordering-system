import {
    createDeliveryPersonController,
    registerDeliveryPersonController,
    deleteDeliveryPersonController,
    getAllDeliveryPersonController,
    getDeliveryPersonByIdController,
    updateDeliveryPersonController,
    updateLocationController,
    loginDeliveryPersonController,
    updateOwnLocationController
} from "../controller/deliveryPersonController.js"
import express, {Router} from "express";
import {authenticateDeliveryPerson} from "../middleware/deliveryAuth.js";
import {authenticateAdmin} from "../middleware/adminAuth.js";

const router: Router = express.Router();

router.get("", authenticateAdmin, getAllDeliveryPersonController);
router.get("/:id", authenticateAdmin, getDeliveryPersonByIdController);
router.post("/login", loginDeliveryPersonController);
router.post("/register", registerDeliveryPersonController);
router.patch("/location", authenticateDeliveryPerson, updateOwnLocationController);
router.post("", authenticateAdmin, createDeliveryPersonController);
router.put("/:id", authenticateAdmin, updateDeliveryPersonController);
router.put("/:id/location", authenticateAdmin, updateLocationController);
router.delete("/:id", authenticateAdmin, deleteDeliveryPersonController);

export default router;