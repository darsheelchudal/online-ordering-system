import {createOrdersService, getAllOrdersService, getCustomerOrdersService, deleteOrderService, cancelCustomerOrderService, assignDeliveryPersonService, getDeliveryPersonsForOrderService, getDeliveryOrdersService, updateDeliveryOrderStatusService} from "../service/ordersService.js";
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

const deleteOrderController = async (req: Request, res: Response): Promise<void> => {
    try {
        const deletedOrder = await deleteOrderService(Number(req.params.id));
        res.status(200).json({message: "Order deleted successfully.", data: deletedOrder});
    } catch (err) {
        const message = (err as Error).message;
        res.status(message === "Order not found." ? 404 : 400).json({message});
    }
};

const cancelCustomerOrderController = async (req: Request, res: Response): Promise<void> => {
    try {
        const customerId = (req as any).customer.customer_id;
        const cancelledOrder = await cancelCustomerOrderService(Number(req.params.id), customerId);
        res.status(200).json({message: "Order cancelled successfully.", data: cancelledOrder});
    } catch (err) {
        const message = (err as Error).message;
        res.status(message === "Order not found." ? 404 : 400).json({message});
    }
};

const assignDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const deliveryPerson_id = req.body.deliveryperson_id ?? req.body.deliveryPerson_id;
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
        const message = (err as Error).message;
        res.status(message === "Order not found." ? 404 : 400).json({message});
    }
}

const getDeliveryPersonsForOrderController = async (req: Request, res: Response): Promise<void> => {
    try {
        res.status(200).json(await getDeliveryPersonsForOrderService(Number(req.params.id)));
    } catch (err) {
        const message = (err as Error).message;
        res.status(message === "Order not found." ? 404 : 400).json({message});
    }
};

const getDeliveryOrdersController = async (req: Request, res: Response): Promise<void> => {
    try {
        res.status(200).json(await getDeliveryOrdersService((req as any).deliveryPerson.deliveryperson_id));
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
};

const updateDeliveryOrderStatusController = async (req: Request, res: Response): Promise<void> => {
    try {
        const order = await updateDeliveryOrderStatusService(Number(req.params.id), (req as any).deliveryPerson.deliveryperson_id, String(req.body.status).toLowerCase());
        res.status(200).json({message: "Order status updated successfully.", data: order});
    } catch (err) {
        res.status(400).json({message: (err as Error).message});
    }
};

export {createOrdersController, getAllOrdersController, getCustomerOrdersController, deleteOrderController, cancelCustomerOrderController, assignDeliveryPersonController, getDeliveryPersonsForOrderController, getDeliveryOrdersController, updateDeliveryOrderStatusController};
