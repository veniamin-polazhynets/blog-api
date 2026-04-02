import { pool } from "../db/db";
import { Article, CreateArticleDao } from "../types/article";

export const articlesRepository = {
    async postArticle(dao: CreateArticleDao): Promise<Article> {
        const { title, text } = dao;

        const query =
            "INSERT INTO articles (title, text) VALUES ($1, $2) RETURNING id, title, text, created_at";

        const { rows } = await pool.query(query, [title, text]);

        return rows[0];
    },
};
