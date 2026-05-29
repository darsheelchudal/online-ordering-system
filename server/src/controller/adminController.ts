import {createAdminService, loginAdminService, googleLoginAdminService} from "../service/adminService.js";
import type {Request, Response} from "express";

const createAdminController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await createAdminService(req.body);
        res.status(201).json({message: "Admin Created Successfully. ", data: result});
    } catch (err) {
        res.status(400).json({message: (err as Error).message});
    }
}

const loginAdminController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await loginAdminService(req.body);
        res.status(200).json({message: "Login Successful. ", result});
    } catch (err) {
        res.status(401).json({message: (err as Error).message});
    }
}

const googleLoginAdminController = async (req: Request, res: Response): Promise<void> => {
    try {
        const {token} = req.body;
        if (!token) {
            res.status(400).json({message: "Google access token is required. "});
            return;
        }

        const result = await googleLoginAdminService(token);

        res.status(201).json({message: "Login Successful", result})
    } catch (err) {
        res.status(401).json({message: (err as Error).message});
    }
}

export {createAdminController, loginAdminController}