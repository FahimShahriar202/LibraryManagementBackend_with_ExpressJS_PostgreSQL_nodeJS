import config from "../config";
import type { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";


const generateToken = (payload: JwtPayload) => {

    return jwt.sign(payload, config.jwt_secret as string, {
        expiresIn: "1d"
    });

};


const verifyToken = (token: string) => {

    return jwt.verify(token, config.jwt_secret as string);

};


export const jwtHelpers = {
    generateToken,
    verifyToken
};