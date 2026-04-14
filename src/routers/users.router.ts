import express, { NextFunction, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { usersService } from "../services/users.service";
import { validateBody } from "../middleware/body-validation.middleware";
import { updateUserSchema } from "../schemas/users/update-user.schema";
import { deleteUserSchema } from "../schemas/users/delete-user.schema";
import { validateQuery } from "../middleware/query-validation.middleware";
import { queryArticleSchema } from "../schemas/articles/query-article.schema";
import { articlesService } from "../services/articles.service";

export const usersRouter = express.Router();

usersRouter.get(
    "/:id",
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await usersService.getPublicUserProfile(
                +req.params.id,
            );
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    },
);

usersRouter.get(
    "/me",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await usersService.getCurrentUserProfile(req.user.id);
            res.status(200).json(user);
        } catch (error) {
            next(error);
        }
    },
);

usersRouter.get(
    "/:id/articles",
    validateQuery(queryArticleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const articles = await articlesService.getAllArticlesByUserId(
                +req.params.id,
                req.validatedQuery!,
            );
            res.status(200).json(articles);
        } catch (error) {
            next(error);
        }
    },
);

usersRouter.patch(
    "/me",
    authMiddleware,
    validateBody(updateUserSchema),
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
    validateBody(deleteUserSchema),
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
