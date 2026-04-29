import express, {Router} from "express";

const router: Router = express.Router();

import {
    getAllCategoriesController,
    getCategoryByIdController,
    createCategoryController,
    updateCategoryController,
    deleteCategoryController,
} from "../controller/categoryController.js";

import {upload} from "../middleware/upload.js";

router.get("/", getAllCategoriesController);
router.get("/:id", getCategoryByIdController);
router.post("/", upload.single("category_image"), createCategoryController);
router.patch("/:id", upload.single("category_image"), updateCategoryController);
router.delete("/:id", deleteCategoryController);

export default router;
