import {
    createDeliveryPersonController,
    deleteDeliveryPersonController,
    getAllDeliveryPersonController,
    getDeliveryPersonByIdController,
    updateDeliveryPersonController,
    updateLocationController
} from "../controller/deliveryPersonController.js"
import express, {Router} from "express";

const router: Router = express.Router();


router.get("/deliveryPerson", getAllDeliveryPersonController);
router.get("/deliveryPerson/:id", getDeliveryPersonByIdController);
router.post("/deliveryPerson", createDeliveryPersonController);
router.put("/deliveryPerson/:id", updateDeliveryPersonController);
router.put("/deliveryPerson/location/:id", updateLocationController);
router.delete("/deliveryPerson/:id", deleteDeliveryPersonController);

export default router;