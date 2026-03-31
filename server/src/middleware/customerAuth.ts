import jwt from "jsonwebtoken";
import type {NextFunction, Request, Response} from "express";
import dotenv from "dotenv";

dotenv.config();

const authenticateCustomer = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1]; // Get Token from Bearer <Token>

    console.log("JWT Token : ", req.headers);

    if (!token) {
        return res.status(401).json({message: "No token, authorization denied. "});
    }


    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { customer_id: number };

        // Create req.customer = {customer_id : number}
        (req as any).customer = {customer_id: decoded.customer_id};

        next(); // Move to the next controller
    } catch
        (err) {
        res.status(401).json({message: "Token is not valid", error: (err as Error).message});
    }
}

export {authenticateCustomer}