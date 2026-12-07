import type { RequestHandler } from "express";
import { authService } from "./auth.service";


const register: RequestHandler = async (req, res, next) => {

    try {

        const result = await authService.register(req.body);

        res.status(201).json({
            message: "User Registered Successfully",
            data: result
        });

    } catch (error: unknown) {

        console.log(error);

        res.status(500).json({
            message: "Error, Something went wrong !!!",
            data: error instanceof Error ? error.message : "Unknown error"
        });

    }
};


const login: RequestHandler = async (req, res, next) => {

    try {

        const { email, password } = req.body;

        const { user, token } = await authService.login(email, password);

        res.status(200).json({
            message: "User Logged in Successfully",
            data: { user, token }
        });

    } catch (error: unknown) {

        console.log(error);

        const message = error instanceof Error
            ? error.message
            : "Unknown error";

        res.status(
            message === "Invalid Email or Password" ? 401 : 500
        ).json({
            message: "Error, Something went wrong !!!",
            data: message
        });

    }
};


export const authController = {
    register,
    login
};