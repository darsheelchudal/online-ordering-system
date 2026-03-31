import {createOrdersService} from "../service/ordersService.js";
import type {Request, Response} from "express";
import {createOrders} from "../repository/ordersRepository.js";

const createOrdersController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customer_id = (req as any).user.customer_id;

        const order = await createOrdersService(customer_id, req.body);
        res.status(201).json({message: "Order created successfully. ", data: order});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

export {createOrdersController};
