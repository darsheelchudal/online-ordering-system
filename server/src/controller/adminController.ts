import {createAdminService, loginAdminService, googleLoginAdminService, getDashboardMetricsService} from "../service/adminService.js";
import { runSeed } from "../db/seed.js";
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
        const result = await googleLoginAdminService(req.body);
        res.status(200).json({message: "Google Login Successful. ", result});
    } catch (err) {
        res.status(400).json({message: (err as Error).message});
    }
}

const getDashboardMetricsController = async (req: Request, res: Response): Promise<void> => {
    try {
        const data = await getDashboardMetricsService();
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

const seedDatabaseController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await runSeed();
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

export {createAdminController, loginAdminController, googleLoginAdminController, getDashboardMetricsController, seedDatabaseController}