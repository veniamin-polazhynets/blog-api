import express, { NextFunction, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { usersService } from "../services/users.service";
import { validate } from "../middleware/validation.middleware";
import { updateUserSchema } from "../schemas/users/update-user.schema";
import { deleteUserSchema } from "../schemas/users/delete-user.schema";

export const usersRouter = express.Router();

usersRouter.get(
    "/me",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await usersService.getUserProfile(req.user.id);
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    },
);

usersRouter.patch(
    "/me",
    authMiddleware,
    validate(updateUserSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await usersService.updateUserProfile(
                req.user.id,
                req.body,
            );
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    },
);

usersRouter.delete(
    "/me",
    authMiddleware,
    validate(deleteUserSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await usersService.deleteUserProfile(
                req.user.id,
                req.body,
            );
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    },
);
