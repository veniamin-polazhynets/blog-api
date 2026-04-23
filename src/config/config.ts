import dotenv from "dotenv";

const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
dotenv.config({ path: envFile });

export const NODE_ENV = process.env.NODE_ENV || "development";

export const DB_USER = process.env.DB_USER;
export const DB_HOST = process.env.DB_HOST;
export const DB_NAME = process.env.DB_NAME;
export const DB_PASSWORD = process.env.DB_PASSWORD;
export const DB_PORT = Number(process.env.DB_PORT);

if (!DB_USER || !DB_HOST || !DB_NAME || !DB_PASSWORD || !DB_PORT) {
    throw new Error("Missing database environment variables");
}

if (!process.env.JWT_SECRET) {
    throw new Error("Missing jsonwebtoken secret key");
}

export const JWT_SECRET = process.env.JWT_SECRET;

export const PORT = Number(process.env.PORT) || 8000;
