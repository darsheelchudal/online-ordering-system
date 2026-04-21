import express, { Router } from "express";

const router: Router = express.Router();

import {
  getAllCategoriesController,
  getCategoryByIdController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from "../controller/categoryController.js";

router.get("/", getAllCategoriesController);
router.get("/:id", getCategoryByIdController);
router.post("/", createCategoryController);
router.patch("/:id", updateCategoryController);
router.delete("/:id", deleteCategoryController);

export default router;
