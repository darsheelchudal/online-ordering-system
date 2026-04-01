import jwt from "jsonwebtoken";
import type {Request, Response, NextFunction} from "express";
import dotenv from "dotenv";

dotenv.config();


const authenticateAdmin = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({message: "No Token, authorization denied. "});
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { admin_id: number };

        (req as any).admin = {admin_id: decoded.admin_id};

        next(); // Move to the next middleware or controller
    } catch (err) {
        res.status(403).json({message: "Token is not valid. ", error: (err as Error).message});
    }
}

export {authenticateAdmin};