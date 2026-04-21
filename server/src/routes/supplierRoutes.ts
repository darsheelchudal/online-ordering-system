import {
  getAllSupplierController,
  getSupplierByIdController,
  createSupplierController,
  updateSupplierController,
  deleteSupplierController,
} from "../controller/supplierController.js";
import express, { Router } from "express";

const router: Router = express.Router();

router.get("/", getAllSupplierController);
router.get("/:id", getSupplierByIdController);
router.post("/", createSupplierController);
router.patch("/:id", updateSupplierController);
router.delete("/:id", deleteSupplierController);

export default router;
