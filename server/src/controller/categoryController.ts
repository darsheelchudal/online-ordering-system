import {
    getAllCategoriesService,
    getCategoryByIdService,
    createCategoryService,
    updateCategoryService,
    deleteCategoryService,
} from "../service/categoryService.js";
import {type Request, type Response} from "express";

const getAllCategoriesController = async (req: Request, res: Response): Promise<void> => {
    try {
        const categories = await getAllCategoriesService();
        res.status(200).json(categories);
    } catch (err) {
        res.status(500).json({error: (err as Error).message});
    }
};
const getCategoryByIdController = async (req: Request, res: Response): Promise<void> => {
    try {
        const category = await getCategoryByIdService(Number(req.params.id));
        if (!category) {
            res.status(404).json({error: "Category Not Found"});
        }
        res.status(200).json(category);
    } catch (err) {
        res.status(500).json({error: (err as Error).message});
    }
};
const createCategoryController = async (req: Request, res: Response): Promise<void> => {
    try {
        const image_url: string | null = req.file ? `/uploads/${req.file.filename}` : null;
        const category = await createCategoryService({...req.body, image_url});
        res.status(200).json({message: "Created successfully. ", data: category});
    } catch (err) {
        res.status(500).json({error: (err as Error).message});
    }
};
const updateCategoryController = async (req: Request, res: Response): Promise<void> => {
    try {
        const image_url: string | null = req.file ? `/uploads/${req.file.filename}` : null;
        const category = await updateCategoryService(Number(req.params.id), {...req.body, image_url});
        res.status(200).json({message: "Updated successfully. ", data: category});
    } catch (err) {
        res.status(400).json({error: (err as Error).message});
    }
};
const deleteCategoryController = async (req: Request, res: Response): Promise<void> => {
    try {
        const category = await deleteCategoryService(Number(req.params.id));
        res.status(200).json({message: "Deleted successfully. ", data: category});
    } catch (err) {
        res.status(500).json({error: (err as Error).message});
    }
};

export {
    getAllCategoriesController,
    getCategoryByIdController,
    createCategoryController,
    updateCategoryController,
    deleteCategoryController,
};
