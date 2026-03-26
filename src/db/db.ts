import { Pool } from "pg";

export const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "sql-practice",
    password: "davie1234567890",
    port: 5432,
});
