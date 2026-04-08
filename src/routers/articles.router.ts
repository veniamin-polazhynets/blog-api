import express, { NextFunction, Request, Response } from "express";
import { articlesService } from "../services/articles.service";
import { validateBody } from "../middleware/body-validation.middleware";
import { createArticle } from "../schemas/articles/create-article.schema";
import { authMiddleware } from "../middleware/auth.middleware";
import { validateQuery } from "../middleware/query-validation.middleware";
import { queryArticleSchema } from "../schemas/articles/query-article.schema";

export const articlesRouter = express.Router();

articlesRouter.post(
    "/",
    authMiddleware,
    validateBody(createArticle),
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
