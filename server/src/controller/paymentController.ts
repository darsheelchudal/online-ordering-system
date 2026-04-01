import {processPaymentService} from "../service/paymentService.js";
import type {Request, Response} from "express";

const processPaymentController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customer_id = (req as any).customer.customer_id;

        const result = await processPaymentService(customer_id, req.body);
        res.status(201).json({message: "Payment processed successfully. ", data: result});
    } catch (err) {
        res.status(400).json({message: (err as Error).message});
    }
}

export {processPaymentController}