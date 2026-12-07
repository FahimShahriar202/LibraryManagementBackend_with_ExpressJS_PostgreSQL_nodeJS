
import type { RequestHandler, Request, Response, NextFunction } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";
import type { JwtPayload } from "jsonwebtoken";


const verifyToken: RequestHandler = async (req, res, next) => {

    const authHeader = req.headers.authorization;

    // Checking if authorization header exists
    if (!authHeader) {
        res.status(401).json({
            message: "Access Denied! Token not found!!!"
        });
        return;
    }

    // Extracting the actual token
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
        res.status(401).json({
            message: "Invalid Authorization Format!"
        });
        return;
    }

    try {

        // Verifying the JWT token
        const decoded = jwtHelpers.verifyToken(token);

        console.log({ decoded });

        req.user = decoded as JwtPayload;

        next();


    } catch (error: unknown) {

        console.log(error);

        res.status(401).json({
            message: "Invalid or Expired Token!"
        });

    }
};


const authorizedRoles = (...roles:string[])=>{

    return(req:Request, res:Response, next: NextFunction)=>{

        if(!req.user || !roles.includes(req.user.role)){
            const error =  new Error("Forbidden: You don't have access!!!");
            error.statusCode = 403;

            throw error;
        };
        next();
    }
};



export const authMiddleware = { verifyToken, authorizedRoles };
