import {
  getAllCategoriesService,
  getCategoryByIdService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
} from "../service/categoryService.js";

const getAllCategoriesController = async (req, res) => {
  try {
    const categories = await getAllCategoriesService();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const getCategoryByIdController = async (req, res) => {
  try {
    const category = await getCategoryByIdService(req.params.id);
    if (!category) {
      return res.status(404).json({ error: "Category Not Found" });
    }
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const createCategoryController = () => {
  try {
    const category = createCategoryService(req.body);
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const updateCategoryController = (req, res) => {
  try {
    const category = updateCategoryService(req.params.id, req.body);
    res.json(category);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
const deleteCategoryController = (req, res) => {
  try {
    const category = await deleteCategoryService(req.params.id);
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export {
  getAllCategoriesController,
  getCategoryByIdController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
};
