import jwt from "jsonwebtoken";
import type {NextFunction, Request, Response} from "express";
import dotenv from "dotenv";

dotenv.config();

interface DeliveryToken {
    deliveryperson_id: number;
    role: string;
}

const authenticateDeliveryPerson = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({message: "No token, authorization denied."});
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as DeliveryToken;
        if (decoded.role !== "DELIVERY_PERSON" || !Number.isInteger(decoded.deliveryperson_id)) {
            return res.status(403).json({message: "Delivery authorization required."});
        }

        (req as any).deliveryPerson = {deliveryperson_id: decoded.deliveryperson_id};
        next();
    } catch (err) {
        res.status(401).json({message: "Token is not valid.", error: (err as Error).message});
    }
};

export {authenticateDeliveryPerson};