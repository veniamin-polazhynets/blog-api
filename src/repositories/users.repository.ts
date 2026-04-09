import { pool } from "../db/db";
import { CreateUserDao, UpdateUserDao, User } from "../types/user";

export const usersRepository = {
    async createUser(dao: CreateUserDao): Promise<User> {
        const { email, username, passwordHash } = dao;

        const query =
            "INSERT INTO users (email, username, password_hash) VALUES ($1, $2, $3) RETURNING id, email, username, created_at";

        const { rows } = await pool.query(query, [
            email,
            username,
            passwordHash,
        ]);

        const row = rows[0];

        return {
            id: row.id,
            email: row.email,
            username: row.username,
            passwordHash: row.password_hash,
            createdAt: row.created_at,
        };
    },

    async findUserByEmail(email: string): Promise<User | undefined> {
        const query =
            "SELECT id, email, username, password_hash, created_at FROM users WHERE email = $1";

        const { rows } = await pool.query(query, [email]);

        const row = rows[0];
        if (!row) return undefined;

        return {
            id: row.id,
            email: row.email,
            username: row.username,
            passwordHash: row.password_hash,
            createdAt: row.created_at,
        };
    },

    async findUserByUsername(username: string): Promise<User | undefined> {
        const query =
            "SELECT id, email, username, password_hash, created_at FROM users WHERE username = $1";

        const { rows } = await pool.query(query, [username]);

        const row = rows[0];
        if (!row) return undefined;

        return {
            id: row.id,
            email: row.email,
            username: row.username,
            passwordHash: row.password_hash,
            createdAt: row.created_at,
        };
    },

    async findUserById(userId: number): Promise<User | undefined> {
        const query =
            "SELECT id, email, username, password_hash, created_at FROM users WHERE id = $1";

        const { rows } = await pool.query(query, [userId]);

        const row = rows[0];
        if (!row) return undefined;

        return {
            id: row.id,
            email: row.email,
            username: row.username,
            passwordHash: row.password_hash,
            createdAt: row.created_at,
        };
    },

    async updateUser(userId: number, dao: UpdateUserDao): Promise<User> {
        const fields = [];
        const values = [];
        let index = 1;

        if (dao.email) {
            fields.push(`email = $${index++}`);
            values.push(dao.email);
        }

        if (dao.username) {
            fields.push(`username = $${index++}`);
            values.push(dao.username);
        }

        values.push(userId);

        const query = `
        UPDATE users
        SET ${fields.join(", ")}
        WHERE id = $${index}
        RETURNING id, email, username, created_at
        `;

        const { rows } = await pool.query(query, values);

        const row = rows[0];

        return {
            id: row.id,
            email: row.email,
            username: row.username,
            passwordHash: row.password_hash,
            createdAt: row.created_at,
        };
    },

    async deleteUser(userId: number): Promise<number> {
        const query = "DELETE FROM users WHERE id = $1";

        await pool.query(query, [userId]);

        return userId;
    },
};
