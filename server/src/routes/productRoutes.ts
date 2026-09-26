import {
    getAllProductController,
    getProductByIdController,
    getRecommendedProductsController,
    createProductController,
    updateProductController,
    deleteProductController
} from "../controller/productController.js";
import express, {type Router} from "express";
import {upload} from "../middleware/upload.js";

const router: Router = express.Router();

router.get("/", getAllProductController);
router.get("/recommendations", getRecommendedProductsController);
router.get("/:id", getProductByIdController)
router.post("/", upload.single("image_url"), createProductController);
router.patch("/:id", upload.single("image_url"), updateProductController);
router.delete("/:id", deleteProductController);

export default router;