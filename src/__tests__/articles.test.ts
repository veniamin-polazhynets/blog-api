import request from "supertest";
import { app } from "../app";
import { pool } from "../db/db";
import {
    createArticle,
    createManyArticles,
    generateArticleData,
    generateCredentials,
    registerUser,
    testUnauthorizedCases,
} from "./helpers";
import { ArticleResponse } from "../types/article";

describe("Articles", () => {
    describe("POST /articles", () => {
        it("should create article and return 201", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const response = await request(app)
                .post("/articles")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({
                    title: articleData.title,
                    text: articleData.text,
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("title");
            expect(response.body).toHaveProperty("text");
            expect(response.body).toHaveProperty("authorId");
            expect(response.body).toHaveProperty("createdAt");
        });

        it("should return 400 when title is not provided", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const response = await createArticle(user.body.token, {
                text: articleData.text,
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when text is not provided", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const response = await createArticle(user.body.token, {
                title: articleData.title,
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when title length is too short", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(2, 100);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        it("should return 400 when title length is too long", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(101, 100);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        it("should return 400 when text length is too short", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 99);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        it("should return 400 when text length is too long", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 10001);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        testUnauthorizedCases("post", "/articles");
    });

    describe("GET /articles", () => {
        it("should return empty data array, meta, and 200 when there's no articles", async () => {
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

        it("should return data array, meta, and 200", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            await createArticle(user.body.token, articleData);

            const response = await request(app).get("/articles");

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("data");
            expect(response.body).toHaveProperty("meta");
            expect(response.body.data.length).toBe(1);
            expect(response.body.meta).toHaveProperty("totalItems");
            expect(response.body.meta).toHaveProperty("totalPages");
            expect(response.body.meta).toHaveProperty("currentPage");
            expect(response.body.meta).toHaveProperty("pageSize");

            const article = response.body.data[0];

            expect(article).toHaveProperty("id");
            expect(article).toHaveProperty("title");
            expect(article).toHaveProperty("text");
            expect(article).toHaveProperty("authorId");
            expect(article).toHaveProperty("createdAt");
        });

        it("should apply default pagination", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createManyArticles(10, user.body.token);

            const response = await request(app).get("/articles");

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("data");
            expect(response.body).toHaveProperty("meta");
            expect(response.body.data.length).toBe(5);
            expect(response.body.meta).toHaveProperty("totalItems");
            expect(response.body.meta).toHaveProperty("totalPages");
            expect(response.body.meta).toHaveProperty("currentPage");
            expect(response.body.meta).toHaveProperty("pageSize");
            expect(response.body.meta.totalItems).toBe(10);
            expect(response.body.meta.totalPages).toBe(2);
            expect(response.body.meta.currentPage).toBe(1);
            expect(response.body.meta.pageSize).toBe(5);
        });

        it("should return correct meta based on pageLimit", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createManyArticles(10, user.body.token);

            const response = await request(app).get("/articles?pageLimit=2");

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("data");
            expect(response.body).toHaveProperty("meta");
            expect(response.body.data.length).toBe(2);
            expect(response.body.meta).toHaveProperty("totalItems");
            expect(response.body.meta).toHaveProperty("totalPages");
            expect(response.body.meta).toHaveProperty("currentPage");
            expect(response.body.meta).toHaveProperty("pageSize");
            expect(response.body.meta.totalItems).toBe(10);
            expect(response.body.meta.totalPages).toBe(5);
            expect(response.body.meta.currentPage).toBe(1);
            expect(response.body.meta.pageSize).toBe(2);
        });

        it("should return correct page based on pageOffset", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createManyArticles(10, user.body.token);

            const response = await request(app).get("/articles?pageOffset=5");

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("data");
            expect(response.body).toHaveProperty("meta");
            expect(response.body.data.length).toBe(5);
            expect(response.body.meta).toHaveProperty("totalItems");
            expect(response.body.meta).toHaveProperty("totalPages");
            expect(response.body.meta).toHaveProperty("currentPage");
            expect(response.body.meta).toHaveProperty("pageSize");
            expect(response.body.meta.totalItems).toBe(10);
            expect(response.body.meta.totalPages).toBe(2);
            expect(response.body.meta.currentPage).toBe(2);
            expect(response.body.meta.pageSize).toBe(5);
        });

        it("should return empty array when page is out of range", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createManyArticles(10, user.body.token);

            const response = await request(app).get("/articles?pageOffset=10");

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("data");
            expect(response.body).toHaveProperty("meta");
            expect(response.body.data).toEqual([]);
            expect(response.body.meta).toHaveProperty("totalItems");
            expect(response.body.meta).toHaveProperty("totalPages");
            expect(response.body.meta).toHaveProperty("currentPage");
            expect(response.body.meta).toHaveProperty("pageSize");
            expect(response.body.meta.totalItems).toBe(10);
            expect(response.body.meta.totalPages).toBe(2);
            expect(response.body.meta.currentPage).toBe(3);
            expect(response.body.meta.pageSize).toBe(5);
        });

        it("should find articles based on search", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createArticle(user.body.token, {
                title: "BBB",
                text: "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
            });

            await createArticle(user.body.token, {
                title: "AAA",
                text: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
            });

            const response = await request(app).get("/articles?search=A");

            const allMatch = response.body.data.every(
                (article: ArticleResponse) =>
                    article.title.includes("A") || article.text.includes("A"),
            );

            expect(allMatch).toBe(true);
        });

        it("should return articles by creationDate filter", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createManyArticles(10, user.body.token);

            const today = new Date().toISOString().split("T")[0];

            const response = await request(app).get(
                `/articles?creationDate=${today}`,
            );

            expect(response.body.data.length).toBeGreaterThan(0);
            response.body.data.forEach((article: ArticleResponse) => {
                expect(article.createdAt.startsWith(today)).toBe(true);
            });
        });

        it("should sort articles by title asc", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createArticle(user.body.token, {
                title: "BBB",
                text: "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
            });

            await createArticle(user.body.token, {
                title: "AAA",
                text: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
            });

            const response = await request(app).get(
                "/articles?sort=title&order=asc",
            );

            const titles = response.body.data.map(
                (a: ArticleResponse) => a.title,
            );

            const sorted = [...titles].sort((a, b) => a.localeCompare(b));

            expect(titles).toEqual(sorted);
        });

        it("should sort articles by title desc", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createArticle(user.body.token, {
                title: "BBB",
                text: "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
            });

            await createArticle(user.body.token, {
                title: "AAA",
                text: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
            });

            const response = await request(app).get(
                "/articles?sort=title&order=desc",
            );

            const titles = response.body.data.map(
                (a: ArticleResponse) => a.title,
            );

            const sorted = [...titles].sort((a, b) => b.localeCompare(a));

            expect(titles).toEqual(sorted);
        });

        it("should apply all the filters", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            await createArticle(user.body.token, {
                title: "AAA",
                text: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
            });

            await createArticle(user.body.token, {
                title: "BBB",
                text: "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
            });

            await createArticle(user.body.token, {
                title: "CCC",
                text: "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
            });

            await createArticle(user.body.token, {
                title: "DDD",
                text: "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
            });

            await createArticle(user.body.token, {
                title: "ABC",
                text: "ABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABCABC",
            });

            await createArticle(user.body.token, {
                title: "ABCD",
                text: "ABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCDABCD",
            });

            const today = new Date().toISOString().split("T")[0];

            const response = await request(app).get(
                `/articles?pageLimit=2&pageOffset=1&search=A&creationDate=${today}&sort=title&order=asc`,
            );

            expect(response.body.data.length).toBe(2);
            response.body.data.forEach((article: ArticleResponse) => {
                expect(
                    article.title.includes("A") || article.text.includes("A"),
                ).toBe(true);
                expect(article.createdAt.startsWith(today)).toBe(true);
            });
        });
    });

    describe("GET /articles/:id", () => {
        it("should return article with author info and 200", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(user.body.token, articleData);

            const response = await request(app).get(
                `/articles/${article.body.id}`,
            );

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("title");
            expect(response.body).toHaveProperty("text");
            expect(response.body).toHaveProperty("author");
            expect(response.body.author).toHaveProperty("id");
            expect(response.body.author).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
            expect(response.body.author.id).toBe(user.body.id);
            expect(response.body.author.username).toBe(user.body.username);
        });

        it("should return 404 when article not found", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            await createArticle(user.body.token, articleData);

            const response = await request(app).get("/articles/100");

            expect(response.status).toBe(404);
        });
    });

    describe("PATCH /articles/:id", () => {
        it("should update article and return 200", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(user.body.token, articleData);

            const response = await request(app)
                .patch(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({
                    title: "New Title",
                    text: "New TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew Text",
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("title");
            expect(response.body).toHaveProperty("text");
            expect(response.body).toHaveProperty("authorId");
            expect(response.body).toHaveProperty("createdAt");
            expect(response.body.title).toBe("New Title");
            expect(response.body.text).toBe(
                "New TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew Text",
            );
        });

        it("should return 400 when there's nothing to update", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(user.body.token, articleData);

            const response = await request(app)
                .patch(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({});

            expect(response.status).toBe(400);
        });

        it("should return 403 when user tries to edit not their article", async () => {
            const ownerCredentials = generateCredentials();

            const owner = await registerUser(ownerCredentials);

            const currentUserCredentials = generateCredentials();

            const currentUser = await registerUser(currentUserCredentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(owner.body.token, articleData);

            const response = await request(app)
                .patch(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${currentUser.body.token}`)
                .send({
                    title: "New Title",
                    text: "New TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew Text",
                });

            expect(response.status).toBe(403);
        });

        it("should return 404 when article not found", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            await createArticle(user.body.token, articleData);

            const response = await request(app)
                .patch("/articles/100")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({
                    title: "New Title",
                    text: "New TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew TextNew Text",
                });

            expect(response.status).toBe(404);
        });

        testUnauthorizedCases("patch", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(user.body.token, articleData);

            return `/articles/${article.body.id}`;
        });
    });

    describe("DELETE /articles/:id", () => {
        it("should delete article and return 204", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(user.body.token, articleData);

            const response = await request(app)
                .delete(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${user.body.token}`);

            expect(response.status).toBe(204);
        });

        it("should return 403 when user tries to delete not their article", async () => {
            const ownerCredentials = generateCredentials();

            const owner = await registerUser(ownerCredentials);

            const currentUserCredentials = generateCredentials();

            const currentUser = await registerUser(currentUserCredentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(owner.body.token, articleData);

            const response = await request(app)
                .delete(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${currentUser.body.token}`);

            expect(response.status).toBe(403);
        });

        it("should return 404 when article not found", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            await createArticle(user.body.token, articleData);

            const response = await request(app)
                .delete("/articles/100")
                .set("Authorization", `Bearer ${user.body.token}`);

            expect(response.status).toBe(404);
        });

        testUnauthorizedCases("delete", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const articleData = generateArticleData(3, 100);

            const article = await createArticle(user.body.token, articleData);

            return `/articles/${article.body.id}`;
        });
    });
});

afterEach(async () => {
    await pool.query("TRUNCATE articles, users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
    await pool.end();
});
