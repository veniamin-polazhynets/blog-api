import express, { NextFunction, Request, Response } from "express";
import { validate } from "../middleware/validation.middleware";
import { registrationSchema } from "../schemas/users/registration.schema";
import { authService } from "../services/auth.service";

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
