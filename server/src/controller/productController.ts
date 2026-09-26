import {
    createProductService, deleteProductService,
    getAllProductService,
    getProductByIdService,
    getRecommendedProductsService,
    updateProductService,
} from "../service/productService.js"
import type {Request, Response} from "express"

const getAllProductController = async (req: Request, res: Response): Promise<void> => {
    try {
        const products = await getAllProductService();
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const getProductByIdController = async (req: Request, res: Response): Promise<void> => {
    try {
        const product = await getProductByIdService(Number(req.params.id));
        res.status(200).json(product);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const getRecommendedProductsController = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
        const products = await getRecommendedProductsService(query);
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const createProductController = async (req: Request, res: Response): Promise<void> => {
    try {
        const image_url: string | null = req.file ? `/uploads/${req.file.filename}` : null;
        const product = await createProductService({...req.body, image_url});
        res.status(200).json({message: "Product created successfully. ", data: product});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const updateProductController = async (req: Request, res: Response): Promise<void> => {
    try {
        const image_url: string | null = req.file ? `/uploads/${req.file.filename}` : null;
        const product = await updateProductService(Number(req.params.id), {...req.body, image_url});
        res.status(200).json({message: "Product updated successfully. ", data: product});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const deleteProductController = async (req: Request, res: Response): Promise<void> => {
    try {
        const product = await deleteProductService(Number(req.params.id));
        res.status(200).json({message: "Product Deleted Successfully . ", data: product});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

export {
    getAllProductController,
    getProductByIdController,
    getRecommendedProductsController,
    createProductController,
    updateProductController,
    deleteProductController
}