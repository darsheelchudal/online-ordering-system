import {
  createProduct,
  deleteProduct,
  getAllProduct,
  getProductById,
  updateProduct,
} from "../repository/productRepository.js";

import { getCategoryById } from "../repository/categoryRepository.js";
import { getSupplierById } from "../repository/supplierRepository.js";

import type { CreateProductDTO } from "../types/product.types.js";

const getAllProductService = async () => {
  const result = await getAllProduct();
  return result;
};

const getProductByIdService = async (id: number) => {
  const result = await getProductById(id);
  return result;
};

const createProductService = async (data: CreateProductDTO) => {
  if (!data.name || !data.price) {
    throw new Error("Name and Price are required.");
  }

  const category = await getCategoryById(data.category_id);
  if (!category) {
    throw new Error("Invalid Category ID. ");
  }

  const supplier = await getSupplierById(data.supplier_id);
  if (!supplier) {
    throw new Error("Invalid Supplier ID.");
  }

  const result = await createProduct(data);
  return result;
  
};
