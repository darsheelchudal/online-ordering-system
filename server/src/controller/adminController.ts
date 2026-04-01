import {createAdminService, loginAdminService} from "../service/adminService.js";
import type {Request, Response} from "express";

const createAdminController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await createAdminService(req.body);
        res.status(201).json({message: "Admin Created Successfully. ", data: result});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const loginAdminController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await loginAdminService(req.body);
        res.status(200).json({message: "Login Successful. ", data: result});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

export {createAdminController, loginAdminController}