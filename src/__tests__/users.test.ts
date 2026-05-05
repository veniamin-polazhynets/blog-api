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

describe("Users", () => {
    describe("GET /users/:id", () => {
        it("should return public user profile and 200", async () => {
            const { user } = await createUser();

            const response = await request(app).get(`/users/${user.body.id}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
        });

        it("should return 404 when user does not exist", async () => {
            const response = await request(app).get("/users/100");

            expect(response.status).toBe(404);
        });
    });

    describe("GET /users/me", () => {
        it("should return current user profile and 200", async () => {
            const { user } = await createUser();

            const response = await request(app)
                .get("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("email");
            expect(response.body).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
        });

        testUnauthorizedCases("get", "/users/me");
    });

    describe("GET /users/:id/articles", () => {
        it("should return empty data array, meta, and 200 when there's no articles", async () => {
            const { user } = await createUser();

            const response = await request(app).get(
                `/users/${user.body.id}/articles`,
            );

            expect(response.status).toBe(200);
            expectArticlesListBody(response);
            expectArticlesListMeta(response);
        });

        it("should return data array, meta, and 200", async () => {
            const { user } = await createUser();

            await createArticle(user.body.token, generateArticleData(3, 100));

            const response = await request(app).get(
                `/users/${user.body.id}/articles`,
            );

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
            const { user } = await createArticlesHelper();

            const response = await request(app).get(
                `/users/${user.body.id}/articles`,
            );

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 5);
            expectArticlesListMeta(response, 10, 2, 1, 5);
        });

        it("should return correct meta based on pageLimit", async () => {
            const { user } = await createArticlesHelper();

            const response = await request(app).get(
                `/users/${user.body.id}/articles?pageLimit=2`,
            );

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 2);
            expectArticlesListMeta(response, 10, 5, 1, 2);
        });

        it("should return correct page based on pageOffset", async () => {
            const { user } = await createArticlesHelper();

            const response = await request(app).get(
                `/users/${user.body.id}/articles?pageOffset=5`,
            );

            expect(response.status).toBe(200);
            expectArticlesListBody(response, 5);
            expectArticlesListMeta(response, 10, 2, 2, 5);
        });

        it("should return empty array when page is out of range", async () => {
            const { user } = await createArticlesHelper();

            const response = await request(app).get(
                `/users/${user.body.id}/articles?pageOffset=10`,
            );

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

            const response = await request(app).get(
                `/users/${user.body.id}/articles?search=A`,
            );

            const allMatch = response.body.data.every(
                (article: ArticleResponse) =>
                    article.title.includes("A") || article.text.includes("A"),
            );

            expect(allMatch).toBe(true);
        });

        it("should return articles by creationDate filter", async () => {
            const { user } = await createArticlesHelper();

            const today = new Date().toISOString().split("T")[0];

            const response = await request(app).get(
                `/users/${user.body.id}/articles?creationDate=${today}`,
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
                `/users/${user.body.id}/articles?sort=title&order=asc`,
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
                `/users/${user.body.id}/articles?sort=title&order=desc`,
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
                `/users/${user.body.id}/articles?pageLimit=2&pageOffset=1&search=A&creationDate=${today}&sort=title&order=asc`,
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

    describe("PATCH /users/me", () => {
        it("should update user and return 200", async () => {
            const { user } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({
                    email: "user@gmail.com",
                    username: "User",
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("email");
            expect(response.body).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
            expect(response.body.email).toBe("user@gmail.com");
            expect(response.body.username).toBe("User");
        });

        it("should update only email and return 200", async () => {
            const { credentials, user } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({
                    email: "user@gmail.com",
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("email");
            expect(response.body).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
            expect(response.body.email).toBe("user@gmail.com");
            expect(response.body.username).toBe(credentials.username);
        });

        it("should update only username and return 200", async () => {
            const { credentials, user } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({
                    username: "User",
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("email");
            expect(response.body).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
            expect(response.body.email).toBe(credentials.email);
            expect(response.body.username).toBe("User");
        });

        it("should return 400 when there's nothing to update", async () => {
            const { user } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({});

            expect(response.status).toBe(400);
        });

        it("should return 400 when email for update is the same as the current", async () => {
            const { credentials, user } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({ email: credentials.email });

            expect(response.status).toBe(400);
        });

        it("should return 400 when username for update is the same as the current", async () => {
            const { credentials, user } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({ username: credentials.username });

            expect(response.status).toBe(400);
        });

        it("should return 409 when email for update already exists", async () => {
            const { credentials: firstUserCredentials } = await createUser();

            const { user: secondUser } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${secondUser.body.token}`)
                .send({ email: firstUserCredentials.email });

            expect(response.status).toBe(409);
        });

        it("should return 409 when username for update already exists", async () => {
            const { credentials: firstUserCredentials } = await createUser();

            const { user: secondUser } = await createUser();

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${secondUser.body.token}`)
                .send({ username: firstUserCredentials.username });

            expect(response.status).toBe(409);
        });

        testUnauthorizedCases("patch", "/users/me");
    });

    describe("DELETE /users/me", () => {
        it("should delete user and return 200", async () => {
            const { credentials, user } = await createUser();

            const response = await request(app)
                .delete("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({ password: credentials.password });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("deletedUserId");
        });

        testUnauthorizedCases("delete", "/users/me");
    });
});

afterEach(async () => {
    await pool.query("TRUNCATE articles, users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
    await pool.end();
});
