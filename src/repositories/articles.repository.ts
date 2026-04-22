import { pool } from "../db/db";
import {
    Article,
    ArticleWithAuthor,
    CreateArticleDao,
    QueryArticleDao,
    UpdateArticleDao,
} from "../types/article";
import { ArticleJoinRow, ArticleRow } from "../types/db-rows";

const mapArticle = (row: ArticleRow): Article => {
    return {
        id: row.id,
        title: row.title,
        text: row.text,
        authorId: row.author_id,
        createdAt: row.created_at,
    };
};

const mapArticleWithAuthor = (row: ArticleJoinRow): ArticleWithAuthor => {
    return {
        id: row.id,
        title: row.title,
        text: row.text,
        author: {
            id: row.author_id,
            username: row.username,
        },
        createdAt: row.created_at,
    };
};

const buildWhereClause = (dao: QueryArticleDao, authorId?: number) => {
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

    if (dao.creationDate) {
        const date = new Date(dao.creationDate);
        date.setHours(0, 0, 0, 0);
        const startOfDay = date;

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        conditions.push(
            `(created_at >= $${indexCounter} AND created_at <= $${indexCounter + 1})`,
        );
        values.push(startOfDay, endOfDay);
        indexCounter += 2;
    }

    if (authorId !== undefined) {
        conditions.push(`author_id = $${indexCounter}`);
        values.push(authorId);
        indexCounter++;
    }

    let whereClause = "";

    if (conditions.length > 0) {
        whereClause = `WHERE ${conditions.join(" AND ")}`;
    }

    return { whereClause, values, indexCounter };
};

const buildOrderByClause = (dao: QueryArticleDao) => {
    const sortMap = {
        createdAt: "created_at",
        title: "title",
    };

    const sortKey = dao.sort ?? "createdAt";

    const sortField = sortMap[sortKey];

    const orderField = dao.order === "asc" ? "ASC" : "DESC";

    const orderByClause = `ORDER BY ${sortField} ${orderField}`;

    return { orderByClause };
};

export const articlesRepository = {
    async createArticle(
        authorId: number,
        dao: CreateArticleDao,
    ): Promise<Article> {
        const query = `
            INSERT INTO articles (title, text, author_id)
            VALUES ($1, $2, $3) 
            RETURNING id, title, text, author_id, created_at
        `;

        const values = [dao.title, dao.text, authorId];

        const { rows } = await pool.query(query, values);

        const row = rows[0];

        return mapArticle(row);
    },

    async findArticles(
        dao: QueryArticleDao,
        authorId?: number,
    ): Promise<Article[]> {
        let { whereClause, values, indexCounter } = buildWhereClause(
            dao,
            authorId,
        );
        const { orderByClause } = buildOrderByClause(dao);

        values.push(dao.pageLimit, dao.pageOffset);

        const query = `
            SELECT id, title, text, author_id, created_at 
            FROM articles 
            ${whereClause}
            ${orderByClause}
            LIMIT $${indexCounter++}
            OFFSET $${indexCounter++}
        `;

        const { rows } = await pool.query(query, values);

        return rows.map(mapArticle);
    },

    async countArticles(
        dao: QueryArticleDao,
        authorId?: number,
    ): Promise<number> {
        let { whereClause, values } = buildWhereClause(dao, authorId);

        const query = `
            SELECT COUNT(*) as count 
            FROM articles
            ${whereClause}
        `;

        const { rows } = await pool.query(query, values);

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

    async findArticleByIdWithAuthor(
        articleId: number,
    ): Promise<ArticleWithAuthor | undefined> {
        const query = `
            SELECT a.id, a.title, a.text, a.author_id, u.username, a.created_at
            FROM articles a
            JOIN users u ON a.author_id = u.id
            WHERE a.id = $1
        `;

        const { rows } = await pool.query(query, [articleId]);

        const row = rows[0];

        if (!row) return undefined;

        return mapArticleWithAuthor(row);
    },

    async updateArticle(
        articleId: number,
        authorId: number,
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

        values.push(articleId, authorId);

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
