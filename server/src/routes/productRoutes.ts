import {
    getAllProductController,
    getProductByIdController,
    createProductController,
    updateProductController,
    deleteProductController
} from "../controller/productController.js";
import express, {type Router} from "express";
import {upload} from "../middleware/upload.js";

const router: Router = express.Router();

router.get("/", getAllProductController);
router.get("/:id", getProductByIdController)
router.post("/", upload.single("image"), createProductController);
router.patch("/:id", upload.single("image"), updateProductController);
router.delete("/:id", deleteProductController);

export default router;