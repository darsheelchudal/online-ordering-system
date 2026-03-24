import { pool } from "../config/dbConnection.js";

export interface Category {
  category_id: number;
  name: string;
  description: string | null;
  created_at?: Date;
  updated_at?: Date;
}

const getAllCategories = async (): Promise<Category[]> => {
  const result = await pool.query(
    "SELECT * FROM category ORDER BY category_id",
  );
  return result.rows;
};

// Get category by ID
const getCategoryById = async (id: number): Promise<Category | undefined> => {
  const result = await pool.query(
    "SELECT * FROM category WHERE category_id = $1",
    [id],
  );
  return result.rows[0];
};

// Create a new category
const createCategory = async (data: {
  name: string;
  description: string;
}): Promise<Category> => {
  const { name, description } = data;
  const result = await pool.query(
    "INSERT INTO category (name, description) VALUES ($1, $2) RETURNING *",
    [name, description],
  );
  return result.rows[0];
};

// Update the Category
const updateCategory = async (
  id: number,
  data: { name: string; description: string },
): Promise<Category | undefined> => {
  const { name, description } = data;
  const result = await pool.query(
    "UPDATE category SET name=$1, description=$2, updated_at = NOW() WHERE category_id=$3 RETURNING *",
    [name, description, id],
  );
  return result.rows[0];
};

// Delete the Category
const deleteCategory = async (id: number): Promise<Category | undefined> => {
  const result = await pool.query(
    "DELETE FROM category WHERE category_id=$1 RETURNING *",
    [id],
  );
  return result.rows[0];
};

export {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
