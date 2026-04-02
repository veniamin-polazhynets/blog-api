import express, { NextFunction, Request, Response } from "express";
import { pool } from "../db/db";
import { articlesService } from "../services/articles.service";
import { validate } from "../middleware/validation.middleware";
import { createArticle } from "../schemas/articles/create-article.schema";

export const articlesRouter = express.Router();

articlesRouter.post(
    "/",
    validate(createArticle),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await articlesService.postArticle(req.body);
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    },
);

articlesRouter.get("/", async (req: Request, res: Response) => {
    const result = await pool.query(
        "SELECT id, title, text, created_at FROM articles ORDER BY id",
    );
    res.json(result.rows);
});
