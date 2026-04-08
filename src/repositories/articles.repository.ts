import { pool } from "../db/db";
import { Article, CreateArticleDao, QueryArticleDao } from "../types/article";

export const articlesRepository = {
    async createArticle(
        userId: number,
        dao: CreateArticleDao,
    ): Promise<Article> {
        const { title, text } = dao;

        const query =
            "INSERT INTO articles (title, text, author_id) VALUES ($1, $2, $3) RETURNING id, title, text, author_id, created_at";

        const { rows } = await pool.query(query, [title, text, userId]);

        const row = rows[0];

        return {
            id: row.id,
            title: row.title,
            text: row.text,
            authorId: row.author_id,
            createdAt: row.created_at,
        };
    },

    async getAllArticles(dao: QueryArticleDao): Promise<Article[]> {
        const { pageLimit, pageOffset } = dao;

        const query =
            "SELECT * FROM articles ORDER BY created_at DESC LIMIT $1 OFFSET $2";

        const { rows } = await pool.query(query, [pageLimit, pageOffset]);

        return rows.map((row) => ({
            id: row.id,
            title: row.title,
            text: row.text,
            authorId: row.author_id,
            createdAt: row.created_at,
        }));
    },

    async countArticles(): Promise<number> {
        const query = "SELECT COUNT(*) as count FROM articles";

        const { rows } = await pool.query(query);

        return Number(rows[0].count);
    },
};
