import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
} from "../repository/categoryRepository.js";
import {
    type Category,
    type CreateCategoryDTO,
    type UpdateCategoryDTO,
} from "../types/category.types.js";
import {deleteFile} from "../utils/file.js";

const getAllCategoriesService = async (): Promise<Category[]> => {
    return await getAllCategories();
};

const getCategoryByIdService = async (id: number): Promise<Category | null> => {
    const result = await getCategoryById(id);
    return result;
};

const createCategoryService = async (
    data: CreateCategoryDTO,
): Promise<Category | null> => {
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
    data: UpdateCategoryDTO,
): Promise<Category | null> => {
    const result = await updateCategory(id, data);
    return result;
};

const deleteCategoryService = async (id: number): Promise<Category | null> => {
    const result = await deleteCategory(id);
    if (result && result.image_url) {
        deleteFile(result.image_url);
    }
    return result;
};

export {
    getAllCategoriesService,
    getCategoryByIdService,
    createCategoryService,
    updateCategoryService,
    deleteCategoryService,
};
