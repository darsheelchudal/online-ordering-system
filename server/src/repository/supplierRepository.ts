import { pool } from "../config/dbConnection.js";
import {
  type Supplier,
  type CreateSupplierDTO,
  type UpdateSupplierDTO,
} from "../types/supplier.types.js";

const findAllSupplier = async (): Promise<Supplier[]> => {
  const result = await pool.query(
    "SELECT * FROM supplier ORDER BY supplier_id",
  );
  return result.rows;
};

const findOneSupplier = async (id: number): Promise<Supplier | undefined> => {
  const result = await pool.query(
    "SELECT * FROM supplier WHERE supplier_id = $1",
    [id],
  );
  return result.rows[0];
};

const createSupplier = async (data: CreateSupplierDTO): Promise<Supplier> => {
  const { name, email, phone, address, status } = data;
  const result = await pool.query(
    "INSERT INTO supplier(name,email,phone,address,status) VALUES($1,$2,$3,$4,$5) RETURNING *",
    [name, email, phone, address, status],
  );
  return result.rows[0];
};

const updateSupplier = async (
  id: number,
  data: UpdateSupplierDTO,
): Promise<Supplier | undefined> => {
  const { name, email, phone, address, status } = data;
  const result = await pool.query(
    "UPDATE supplier SET name=$1, email=$2, phone=$3, address=$4, address=$5, status=$6, updated_at=NOW() WHERE supplier_id=$7 RETURNING *",
    [name, email, phone, address, status],
  );
  return result.rows[0];
};

const deleteSupplier = async (id: number): Promise<Supplier> => {
  const result = await pool.query(
    "DELETE FROM supplier WHERE supplier_id=$1 RETURNING *",
    [id],
  );
  return result.rows[0];
};

export {
  findAllSupplier,
  findOneSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
