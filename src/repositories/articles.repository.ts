import { pool } from "../db/db";
import {
    Article,
    CreateArticleDao,
    QueryArticleDao,
    UpdateArticleDao,
} from "../types/article";
import { ArticleRow } from "../types/db-rows";

const mapArticle = (row: ArticleRow): Article => {
    return {
        id: row.id,
        title: row.title,
        text: row.text,
        authorId: row.author_id,
        createdAt: row.created_at,
    };
};

export const articlesRepository = {
    async createArticle(
        userId: number,
        dao: CreateArticleDao,
    ): Promise<Article> {
        const query = `
            INSERT INTO articles (title, text, author_id)
            VALUES ($1, $2, $3) 
            RETURNING id, title, text, author_id, created_at
        `;

        const values = [dao.title, dao.text, userId];

        const { rows } = await pool.query(query, values);

        const row = rows[0];

        return mapArticle(row);
    },

    async findAllArticles(dao: QueryArticleDao): Promise<Article[]> {
        const conditions = [];
        const values = [];
        let indexCounter = 1;

        if (dao.search) {
            conditions.push(
                `(title ILIKE $${indexCounter} OR text ILIKE $${indexCounter})`,
            );
            values.push(`%${dao.search}%`);
            indexCounter++;
        }

        let whereClause = "";

        if (conditions.length > 0) {
            whereClause = `WHERE ${conditions.join(" AND ")}`;
        }

        const sortMap = {
            createdAt: "created_at",
            title: "title",
        };

        const sortKey = dao.sort ?? "createdAt";

        const sortField = sortMap[sortKey];

        let orderField: "ASC" | "DESC" = "DESC";

        if (dao.order === "asc") {
            orderField = "ASC";
        } else if (dao.order === "desc") {
            orderField = "DESC";
        }

        values.push(dao.pageLimit, dao.pageOffset);

        const query = `
            SELECT id, title, text, author_id, created_at 
            FROM articles 
            ${whereClause}
            ORDER BY ${sortField} ${orderField}
            LIMIT $${indexCounter++}
            OFFSET $${indexCounter++}
        `;

        const { rows } = await pool.query(query, values);

        return rows.map(mapArticle);
    },

    async countArticles(): Promise<number> {
        const query = `
            SELECT COUNT(*) as count 
            FROM articles
        `;

        const { rows } = await pool.query(query);

        return Number(rows[0].count);
    },

    async countArticlesWithFilters(dao: QueryArticleDao): Promise<number> {
        const conditions = [];
        const values = [];
        let indexCounter = 1;

        if (dao.search) {
            conditions.push(
                `(title ILIKE $${indexCounter} OR text ILIKE $${indexCounter})`,
            );
            values.push(`%${dao.search}%`);
            indexCounter++;
        }

        let whereClause = "";

        if (conditions.length > 0) {
            whereClause = `WHERE ${conditions.join(" AND ")}`;
        }

        const query = `
            SELECT COUNT(*) as count 
            FROM articles
            ${whereClause}
        `;

        const { rows } = await pool.query(query, values);

        return Number(rows[0].count);
    },

    async findAllArticlesByAuthorId(
        authorId: number,
        dao: QueryArticleDao,
    ): Promise<Article[]> {
        const query = `
            SELECT id, title, text, author_id, created_at
            FROM articles
            WHERE author_id = $1
            ORDER BY created_at DESC 
            LIMIT $2
            OFFSET $3
        `;

        const values = [authorId, dao.pageLimit, dao.pageOffset];

        const { rows } = await pool.query(query, values);

        return rows.map(mapArticle);
    },

    async countArticlesByAuthorId(authorId: number): Promise<number> {
        const query = `
            SELECT COUNT(*) as count 
            FROM articles
            WHERE author_id = $1
        `;

        const { rows } = await pool.query(query, [authorId]);

        return Number(rows[0].count);
    },

    async findArticleById(articleId: number): Promise<Article | undefined> {
        const query = `
            SELECT id, title, text, author_id, created_at 
            FROM articles 
            WHERE id = $1
        `;

        const { rows } = await pool.query(query, [articleId]);

        const row = rows[0];

        if (!row) return undefined;

        return mapArticle(row);
    },

    async updateArticle(
        articleId: number,
        userId: number,
        dao: UpdateArticleDao,
    ): Promise<Article | undefined> {
        const fields = [];
        const values = [];
        let indexCounter = 1;

        if (dao.title !== undefined) {
            fields.push(`title = $${indexCounter++}`);
            values.push(dao.title);
        }

        if (dao.text !== undefined) {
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

        return mapArticle(row);
    },

    async deleteArticle(articleId: number, authorId: number): Promise<boolean> {
        const query = `
            DELETE FROM articles 
            WHERE id = $1 AND author_id = $2
        `;

        const values = [articleId, authorId];

        const result = await pool.query(query, values);

        return result.rowCount !== null && result.rowCount > 0;
    },
};
