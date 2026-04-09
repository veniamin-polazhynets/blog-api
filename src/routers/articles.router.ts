import express, { NextFunction, Request, Response } from "express";
import { articlesService } from "../services/articles.service";
import { validateBody } from "../middleware/body-validation.middleware";
import { createArticleSchema } from "../schemas/articles/create-article.schema";
import { authMiddleware } from "../middleware/auth.middleware";
import { validateQuery } from "../middleware/query-validation.middleware";
import { queryArticleSchema } from "../schemas/articles/query-article.schema";
import { updateArticleSchema } from "../schemas/articles/update-article.schema";

export const articlesRouter = express.Router();

articlesRouter.post(
    "/",
    authMiddleware,
    validateBody(createArticleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const article = await articlesService.createArticle(
                req.user.id,
                req.body,
            );
            res.status(201).json(article);
        } catch (error) {
            next(error);
        }
    },
);

articlesRouter.get(
    "/",
    validateQuery(queryArticleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const articles = await articlesService.getAllArticles(
                req.validatedQuery!,
            );
            res.status(200).json(articles);
        } catch (error) {
            next(error);
        }
    },
);

articlesRouter.get(
    "/:id",
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const articleId = req.params.id;
            const article = await articlesService.getArticleById(+articleId);
            res.status(200).json(article);
        } catch (error) {
            next(error);
        }
    },
);

articlesRouter.patch(
    "/:id",
    authMiddleware,
    validateBody(updateArticleSchema),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const articleId = req.params.id;
            const userId = req.user.id;
            const body = req.body;
            const article = await articlesService.updateArticle(
                +articleId,
                userId,
                body,
            );
            res.status(200).json(article);
        } catch (error) {
            next(error);
        }
    },
);

articlesRouter.delete(
    "/:id",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const articleId = req.params.id;
            const userId = req.user.id;
            await articlesService.deleteArticle(+articleId, userId);
            res.sendStatus(204);
        } catch (error) {
            next(error);
        }
    },
);
