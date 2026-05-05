import request from "supertest";
import { app } from "../app";
import { pool } from "../db/db";
import {
    createArticle,
    createArticlesHelper,
    createUser,
    expectArticlesListBody,
    expectArticlesListMeta,
    generateArticleData,
    generateCredentials,
    generateFixedArticleData,
    registerUser,
    testUnauthorizedCases,
} from "./helpers";
import { ArticleResponse } from "../types/article";

describe("Articles", () => {
    describe("POST /articles", () => {
        it("should create article and return 201", async () => {
            const { user } = await createUser();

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
            const { user } = await createUser();

            const articleData = generateArticleData(3, 100);

            const response = await createArticle(user.body.token, {
                text: articleData.text,
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when text is not provided", async () => {
            const { user } = await createUser();

            const articleData = generateArticleData(3, 100);

            const response = await createArticle(user.body.token, {
                title: articleData.title,
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when title length is too short", async () => {
            const { user } = await createUser();

            const articleData = generateArticleData(2, 100);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        it("should return 400 when title length is too long", async () => {
            const { user } = await createUser();

            const articleData = generateArticleData(101, 100);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        it("should return 400 when text length is too short", async () => {
            const { user } = await createUser();

            const articleData = generateArticleData(3, 99);

            const response = await createArticle(user.body.token, articleData);

            expect(response.status).toBe(400);
        });

        it("should return 400 when text length is too long", async () => {
            const { user } = await createUser();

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
            expectArticlesListBody(response);
            expectArticlesListMeta(response);
        });

        it("should return data array, meta, and 200", async () => {
            const { user } = await createUser();

            await createArticle(user.body.token, generateArticleData(3, 100));

            const response = await request(app).get("/articles");

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 1);
            expectArticlesListMeta(response);

            const article = response.body.data[0];

            expect(article).toHaveProperty("id");
            expect(article).toHaveProperty("title");
            expect(article).toHaveProperty("text");
            expect(article).toHaveProperty("authorId");
            expect(article).toHaveProperty("createdAt");
        });

        it("should apply default pagination", async () => {
            await createArticlesHelper();

            const response = await request(app).get("/articles");

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 5);
            expectArticlesListMeta(response, 10, 2, 1, 5);
        });

        it("should return correct meta based on pageLimit", async () => {
            await createArticlesHelper();

            const response = await request(app).get("/articles?pageLimit=2");

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 2);
            expectArticlesListMeta(response, 10, 5, 1, 2);
        });

        it("should return correct page based on pageOffset", async () => {
            await createArticlesHelper();

            const response = await request(app).get("/articles?pageOffset=5");

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 5);
            expectArticlesListMeta(response, 10, 2, 2, 5);
        });

        it("should return empty array when page is out of range", async () => {
            await createArticlesHelper();

            const response = await request(app).get("/articles?pageOffset=10");

            expect(response.status).toBe(200);
            expectArticlesListBody(response);
            expectArticlesListMeta(response, 10, 2, 3, 5);
        });

        it("should find articles based on search", async () => {
            const { user } = await createUser();

            const articleAData = generateFixedArticleData("A");

            await createArticle(user.body.token, articleAData);

            const articleBData = generateFixedArticleData("B");

            await createArticle(user.body.token, articleBData);

            const response = await request(app).get("/articles?search=A");

            const allMatch = response.body.data.every(
                (article: ArticleResponse) =>
                    article.title.includes("A") || article.text.includes("A"),
            );

            expect(allMatch).toBe(true);
        });

        it("should return articles by creationDate filter", async () => {
            await createArticlesHelper();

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
            const { user } = await createUser();

            const articleAData = generateFixedArticleData("A");

            await createArticle(user.body.token, articleAData);

            const articleBData = generateFixedArticleData("B");

            await createArticle(user.body.token, articleBData);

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
            const { user } = await createUser();

            const articleAData = generateFixedArticleData("A");

            await createArticle(user.body.token, articleAData);

            const articleBData = generateFixedArticleData("B");

            await createArticle(user.body.token, articleBData);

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
            const { user } = await createUser();

            const articleAData = generateFixedArticleData("A");

            await createArticle(user.body.token, articleAData);

            const articleBData = generateFixedArticleData("B");

            await createArticle(user.body.token, articleBData);

            const articleCData = generateFixedArticleData("C");

            await createArticle(user.body.token, articleCData);

            const articleDData = generateFixedArticleData("D");

            await createArticle(user.body.token, articleDData);

            const articleABCData = generateFixedArticleData("ABC");

            await createArticle(user.body.token, articleABCData);

            const articleABCDData = generateFixedArticleData("ABCD");

            await createArticle(user.body.token, articleABCDData);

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
            const { user } = await createUser();

            const article = await createArticle(
                user.body.token,
                generateArticleData(3, 100),
            );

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
            const { user } = await createUser();

            const article = await createArticle(
                user.body.token,
                generateArticleData(3, 100),
            );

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
            const { user } = await createUser();

            const article = await createArticle(
                user.body.token,
                generateArticleData(3, 100),
            );

            const response = await request(app)
                .patch(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({});

            expect(response.status).toBe(400);
        });

        it("should return 403 when user tries to edit not their article", async () => {
            const { user: owner } = await createUser();

            const { user: currentUser } = await createUser();

            const article = await createArticle(
                owner.body.token,
                generateArticleData(3, 100),
            );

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
            const { user } = await createUser();

            await createArticle(user.body.token, generateArticleData(3, 100));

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
            const { user } = await createUser();

            const article = await createArticle(
                user.body.token,
                generateArticleData(3, 100),
            );

            return `/articles/${article.body.id}`;
        });
    });

    describe("DELETE /articles/:id", () => {
        it("should delete article and return 204", async () => {
            const { user } = await createUser();

            const article = await createArticle(
                user.body.token,
                generateArticleData(3, 100),
            );

            const response = await request(app)
                .delete(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${user.body.token}`);

            expect(response.status).toBe(204);
        });

        it("should return 403 when user tries to delete not their article", async () => {
            const { user: owner } = await createUser();

            const { user: currentUser } = await createUser();

            const article = await createArticle(
                owner.body.token,
                generateArticleData(3, 100),
            );

            const response = await request(app)
                .delete(`/articles/${article.body.id}`)
                .set("Authorization", `Bearer ${currentUser.body.token}`);

            expect(response.status).toBe(403);
        });

        it("should return 404 when article not found", async () => {
            const { user } = await createUser();

            await createArticle(user.body.token, generateArticleData(3, 100));

            const response = await request(app)
                .delete("/articles/100")
                .set("Authorization", `Bearer ${user.body.token}`);

            expect(response.status).toBe(404);
        });

        testUnauthorizedCases("delete", async () => {
            const { user } = await createUser();

            const article = await createArticle(
                user.body.token,
                generateArticleData(3, 100),
            );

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
