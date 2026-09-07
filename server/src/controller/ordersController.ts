import {createOrdersService, getAllOrdersService, getCustomerOrdersService, assignDeliveryPersonService} from "../service/ordersService.js";
import type {Request, Response} from "express";

const createOrdersController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customer_id = (req as any).customer.customer_id;

        const order = await createOrdersService(customer_id, req.body);
        res.status(201).json({message: "Order created successfully. ", data: order});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const getAllOrdersController = async (req: Request, res: Response): Promise<void> => {
    try {
        const orders = await getAllOrdersService();
        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const getCustomerOrdersController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customer_id = (req as any).customer.customer_id;
        const orders = await getCustomerOrdersService(customer_id);
        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const assignDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const {deliveryPerson_id} = req.body;
        const orderId = Number(req.params.id);
        const deliveryPersonId = Number(deliveryPerson_id);

        if (!orderId || !deliveryPersonId) {
            res.status(400).json({message: "Order ID and Delivery Person ID are required."});
            return;
        }

        const order = await assignDeliveryPersonService(orderId, deliveryPersonId);
        if (!order) {
            res.status(404).json({message: "Order not found."});
            return;
        }
        res.status(200).json({message: "Delivery person assigned successfully.", data: order});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

export {createOrdersController, getAllOrdersController, getCustomerOrdersController, assignDeliveryPersonController};
