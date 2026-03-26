import type {Request, Response} from "express";
import {
    createSupplierService,
    deleteSupplierService,
    getAllSupplierService,
    getSupplierByIdService,
    updateSupplierService,
} from "../service/supplierService.js";

const getAllSupplierController = async (req: Request, res: Response): Promise<void> => {
    try {
        const suppliers = await getAllSupplierService();
        res.status(200).json(suppliers);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

const getSupplierByIdController = async (req: Request, res: Response): Promise<void> => {
    try {
        const supplier = await getSupplierByIdService(Number(req.params.id));
        res.status(200).json(supplier);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

const createSupplierController = async (req: Request, res: Response): Promise<void> => {
    try {
        const supplier = await createSupplierService(req.body);
        res.status(200).json(supplier);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

const updateSupplierController = async (req: Request, res: Response): Promise<void> => {
    try {
        const supplier = await updateSupplierService(
            Number(req.params.id),
            req.body,
        );
        res.status(200).json(supplier);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

const deleteSupplierController = async (req: Request, res: Response): Promise<void> => {
    try {
        const supplier = await deleteSupplierService(Number(req.params.id));
        res.status(200).json(supplier);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

export {
    getAllSupplierController,
    getSupplierByIdController,
    createSupplierController,
    updateSupplierController,
    deleteSupplierController,
};
