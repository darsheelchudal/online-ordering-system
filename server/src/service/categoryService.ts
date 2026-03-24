import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../repository/categoryRepository.js";

const getAllCategoriesService = async () => {
  return await getAllCategories();
};

const getCategoryByIdService = async (id: number) => {
  return await getCategoryById(id);
};

const createCategoryService = async (data: {
  name: string;
  description: string;
}) => {
  if (!data.name) {
    throw new Error("Category name is required. ");
  }
  const existing = await getAllCategories();
  if (
    existing.find((val) => val.name.toLowerCase() === data.name.toLowerCase())
  ) {
    throw new Error("Category name already exists. ");
  }
  return await createCategory(data);
};

const updateCategoryService = async (
  id: number,
  data: { name: string; description: string },
) => {
  return await updateCategory(id, data);
};

const deleteCategoryService = async (id: number) => {
  return await deleteCategory(id);
};

export {
  getAllCategoriesService,
  getCategoryByIdService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
};
