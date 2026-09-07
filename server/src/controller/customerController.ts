import {registerCustomerService, loginCustomerService} from "../service/customerService.js";
import type {Request, Response} from "express";


const registerCustomerController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customer = await registerCustomerService(req.body);
        res.status(201).json({ message: "Customer created successfully.", data: customer });
    } catch (err: any) {
        const statusCode = err.statusCode || 400;
        res.status(statusCode).json({ message: err.message || "Failed to register customer." });
    }
};

const loginCustomerController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await loginCustomerService(req.body);
        res.status(200).json(result);
    } catch (err: any) {
        const statusCode = err.statusCode || 401;
        res.status(statusCode).json({ message: err.message || "Failed to log in." });
    }
};

export {registerCustomerController, loginCustomerController}