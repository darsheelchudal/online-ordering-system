import { UpdateSupplierDTO } from "./../types/supplier.types";
import {
  getAllSupplier,
  getOneSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../repository/supplierRepository.js";
import {
  type Supplier,
  type CreateSupplierDTO,
} from "../types/supplier.types.js";

const getAllSupplierService = async () => {
  const result = await getAllSupplier();
  return result;
};

const getOneSupplierService = async (id: number) => {
  const result = await getOneSupplier(id);
  return result;
};

const createSupplierService = async (data: CreateSupplierDTO) => {
  if (!data.name) {
    throw new Error("Supplier Name is required.");
  }
  if (data.email) {
    const existingSupplier = await getAllSupplier();
    for (let i = 0; i < existingSupplier.length; i++) {
      if (existingSupplier.email == data.email) {
        throw new Error("Supplier Email already exists.");
      }
    }
  }
  const result = createSupplier(data);
  return result;
};

const updateSupplierService = async (id: number, data: UpdateSupplierDTO) => {
  const result = await updateSupplier(id, data);
  return result;
};

const deleteSupplierService = async (id: number) => {
  const result = await deleteSupplier(id);
  return result;
};
