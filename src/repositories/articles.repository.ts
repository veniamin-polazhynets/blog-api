import { pool } from "../db/db";
import {
    Article,
    CreateArticleDao,
    QueryArticleDao,
    UpdateArticleDao,
} from "../types/article";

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

    async findArticleById(articleId: number): Promise<Article | undefined> {
        const query = "SELECT * FROM articles WHERE id = $1";

        const { rows } = await pool.query(query, [articleId]);

        const row = rows[0];

        if (!row) return undefined;

        return {
            id: row.id,
            title: row.title,
            text: row.text,
            authorId: row.author_id,
            createdAt: row.created_at,
        };
    },

    async updateArticle(
        articleId: number,
        userId: number,
        dao: UpdateArticleDao,
    ): Promise<Article | undefined> {
        const fields = [];
        const values = [];
        let indexCounter = 1;

        if (dao.title) {
            fields.push(`title = $${indexCounter++}`);
            values.push(dao.title);
        }

        if (dao.text) {
            fields.push(`text = $${indexCounter++}`);
            values.push(dao.text);
        }

        values.push(articleId, userId);

        const query = `
        UPDATE articles 
        SET ${fields.join(", ")} 
        WHERE id = $${indexCounter++} AND author_id = $${indexCounter}
        RETURNING id, title, text, author_id, created_at
        `;

        const { rows } = await pool.query(query, values);

        const row = rows[0];

        if (!row) return undefined;

        return {
            id: row.id,
            title: row.title,
            text: row.text,
            authorId: row.author_id,
            createdAt: row.created_at,
        };
    },

    async deleteArticle(articleId: number, userId: number): Promise<boolean> {
        const query = "DELETE FROM articles WHERE id = $1 AND author_id = $2";

        const result = await pool.query(query, [articleId, userId]);

        return result.rowCount !== null && result.rowCount > 0;
    },
};
