import { pool } from "../db/db";
import { CreateUserDao, User } from "../types/user";

export const usersRepository = {
    async createUser(dao: CreateUserDao): Promise<User> {
        const { email, username, password_hash } = dao;

        const query =
            "INSERT INTO users (email, username, password_hash) VALUES ($1, $2, $3) RETURNING id, email, username, created_at";

        const { rows } = await pool.query(query, [
            email,
            username,
            password_hash,
        ]);

        return rows[0];
    },

    async findUserByEmail(email: string): Promise<User | undefined> {
        const query =
            "SELECT id, email, username, password_hash, created_at FROM users WHERE email = $1";

        const { rows } = await pool.query(query, [email]);

        return rows[0];
    },

    async findUserByUsername(username: string): Promise<User | undefined> {
        const query =
            "SELECT id, email, username, password_hash, created_at FROM users WHERE username = $1";

        const { rows } = await pool.query(query, [username]);

        return rows[0];
    },

    async findUserById(id: number): Promise<User | undefined> {
        const query =
            "SELECT id, email, username, password_hash, created_at FROM users WHERE id = $1";

        const { rows } = await pool.query(query, [id]);

        return rows[0];
    },
};
