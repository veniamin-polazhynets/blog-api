import request from "supertest";
import { app } from "../app";
import { pool } from "../db/db";

describe("Articles", () => {
    describe("GET /articles", () => {
        it("should return 200, empty data array and meta when there's no articles", async () => {
            const response = await request(app).get("/articles");

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("data");
            expect(response.body).toHaveProperty("meta");
            expect(response.body.data).toEqual([]);
            expect(response.body.meta).toHaveProperty("totalItems");
            expect(response.body.meta).toHaveProperty("totalPages");
            expect(response.body.meta).toHaveProperty("currentPage");
            expect(response.body.meta).toHaveProperty("pageSize");
        });
    });
});

afterEach(async () => {
    await pool.query("TRUNCATE articles, users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
    await pool.end();
});
