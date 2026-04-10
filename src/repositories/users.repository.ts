import { pool } from "../db/db";
import { UserRow } from "../types/db-rows";
import { CreateUserDao, UpdateUserDao, User } from "../types/user";

const mapUser = (row: UserRow): User => {
    return {
        id: row.id,
        email: row.email,
        username: row.username,
        passwordHash: row.password_hash,
        createdAt: row.created_at,
    };
};

export const usersRepository = {
    async createUser(dao: CreateUserDao): Promise<User> {
        const query = `
            INSERT INTO users (email, username, password_hash)
            VALUES ($1, $2, $3) 
            RETURNING id, email, username, password_hash, created_at
        `;

        const values = [dao.email, dao.username, dao.passwordHash];

        const { rows } = await pool.query(query, values);

        const row = rows[0];

        return mapUser(row);
    },

    async findUserByEmail(email: string): Promise<User | undefined> {
        const query = `
            SELECT id, email, username, password_hash, created_at 
            FROM users 
            WHERE email = $1
        `;

        const { rows } = await pool.query(query, [email]);

        const row = rows[0];

        if (!row) return undefined;

        return mapUser(row);
    },

    async findUserByUsername(username: string): Promise<User | undefined> {
        const query = `
            SELECT id, email, username, password_hash, created_at 
            FROM users 
            WHERE username = $1
        `;

        const { rows } = await pool.query(query, [username]);

        const row = rows[0];

        if (!row) return undefined;

        return mapUser(row);
    },

    async findUserById(userId: number): Promise<User | undefined> {
        const query = `
            SELECT id, email, username, password_hash, created_at 
            FROM users 
            WHERE id = $1
        `;

        const { rows } = await pool.query(query, [userId]);

        const row = rows[0];

        if (!row) return undefined;

        return mapUser(row);
    },

    async updateUser(
        userId: number,
        dao: UpdateUserDao,
    ): Promise<User | undefined> {
        const fields = [];
        const values = [];
        let indexCounter = 1;

        if (dao.email !== undefined) {
            fields.push(`email = $${indexCounter++}`);
            values.push(dao.email);
        }

        if (dao.username !== undefined) {
            fields.push(`username = $${indexCounter++}`);
            values.push(dao.username);
        }

        values.push(userId);

        const query = `
            UPDATE users
            SET ${fields.join(", ")}
            WHERE id = $${indexCounter}
            RETURNING id, email, username, password_hash, created_at
        `;

        const { rows } = await pool.query(query, values);

        const row = rows[0];

        if (!row) return undefined;

        return mapUser(row);
    },

    async deleteUser(userId: number): Promise<number> {
        const query = `
            DELETE FROM users 
            WHERE id = $1
        `;

        await pool.query(query, [userId]);

        return userId;
    },
};
