import express, { NextFunction, Request, Response } from "express";
import { validate } from "../middleware/validation.middleware";
import { registrationSchema } from "../schemas/users/registration.schema";
import { authService } from "../services/auth.service";
import { loginSchema } from "../schemas/users/login.schema";

export const authRouter = express.Router();

authRouter.post(
    "/register",
    validate(registrationSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await authService.registration(req.body);
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    },
);

authRouter.post(
    "/login",
    validate(loginSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = await authService.login(req.body);
            res.status(200).json({ token });
        } catch (error) {
            next(error);
        }
    },
);
