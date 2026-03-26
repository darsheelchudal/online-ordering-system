import {registerCustomerService, loginCustomerService} from "../service/customerService.js";
import type {Request, Response} from "express";


const registerCustomerController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customer = await registerCustomerService(req.body);
        res.status(201).json({message: "Customer created successfully. ", data: customer});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const loginCustomerController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await loginCustomerService(req.body);
        res.json(result);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

export {registerCustomerController, loginCustomerController}