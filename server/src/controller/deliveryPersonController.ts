import {
    createDeliveryPersonService,
    deleteDeliveryPersonService,
    getAllDeliveryPersonService,
    getDeliveryPersonByIdService,
    updateDeliveryPersonService,
    updateLocationService,
    loginDeliveryPersonService
} from "../service/deliveryPersonService.js"
import type {Request, Response} from "express";

const getAllDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const deliveryPeople = await getAllDeliveryPersonService();
        res.status(200).json(deliveryPeople);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const getDeliveryPersonByIdController = async (req: Request, res: Response) => {
    try {
        const deliveryPerson = await getDeliveryPersonByIdService(Number(req.params.id))
        res.status(200).json(deliveryPerson);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const createDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const deliveryPerson = await createDeliveryPersonService(req.body);
        res.status(201).json({message: "Delivery Person created successfully. ", data: deliveryPerson});
    } catch (err) {
        res.status(500).json({message: (err as Error).message})
    }
}

    const registerDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
        try {
            const deliveryPerson = await createDeliveryPersonService(req.body);
            res.status(201).json({message: "Delivery Person registered successfully.", data: deliveryPerson});
        } catch (err) {
            res.status(400).json({message: (err as Error).message});
        }
    }

const updateDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const deliveryPerson = await updateDeliveryPersonService(Number(req.params.id), req.body);
        res.status(200).json({message: "Delivery Person Updated Successfully. ", data: deliveryPerson});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }

}

const updateLocationController = async (req: Request, res: Response): Promise<void> => {
    try {
        const {lat, lon} = req.body;
        const deliveryPerson = await updateLocationService(Number(req.params.id), lat, lon);
        res.status(200).json({message: "Delivery Person's location updated successfully. ", data: deliveryPerson});
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const updateOwnLocationController = async (req: Request, res: Response): Promise<void> => {
    try {
        const {current_lat, current_lon} = req.body;
        const deliveryPerson = await updateLocationService((req as any).deliveryPerson.deliveryperson_id, Number(current_lat), Number(current_lon));
        res.status(200).json({message: "Location updated successfully.", data: deliveryPerson});
    } catch (err) {
        res.status(400).json({message: (err as Error).message});
    }
};

const deleteDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const deliveryPerson = await deleteDeliveryPersonService(Number(req.params.id));
        res.status(200).json(deliveryPerson);
    } catch (err) {
        res.status(500).json({message: (err as Error).message});
    }
}

const loginDeliveryPersonController = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await loginDeliveryPersonService(req.body);
        res.status(200).json({message: "Login successful.", result});
    } catch (err) {
        res.status(401).json({message: (err as Error).message});
    }
}

export {
    getAllDeliveryPersonController,
    getDeliveryPersonByIdController,
    createDeliveryPersonController,
        registerDeliveryPersonController,
    updateDeliveryPersonController,
    updateLocationController,
    updateOwnLocationController,
    deleteDeliveryPersonController,
    loginDeliveryPersonController
}