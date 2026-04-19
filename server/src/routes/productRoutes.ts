import {
    getAllProductController,
    getProductByIdController,
    createProductController,
    updateProductController,
    deleteProductController
} from "../controller/productController.js";
import express, {type Router} from "express";

const router: Router = express.Router();

router.get("/", getAllProductController);
router.get("/:id", getProductByIdController)
router.post("/", createProductController);
router.patch("/:id", updateProductController);
router.delete("/:id", deleteProductController);

export default router;