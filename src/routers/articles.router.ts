import express, { Request, Response } from "express";
import { pool } from "../db/db";

export const articlesRouter = express.Router();

articlesRouter.get("/", async (req: Request, res: Response) => {
    const result = await pool.query("SELECT * FROM articles");
    res.json(result.rows);
});

articlesRouter.post("/", async (req: Request, res: Response) => {
    const { title, text } = req.body;
    const result = await pool.query(
        "INSERT INTO articles (title, text) VALUES ($1, $2) RETURNING *",
        [title, text],
    );
    res.json(result.rows[0]);
});
