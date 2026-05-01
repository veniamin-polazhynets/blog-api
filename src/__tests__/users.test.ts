import request from "supertest";
import { app } from "../app";
import { pool } from "../db/db";
import {
    generateCredentials,
    registerUser,
    testUnauthorizedCases,
} from "./helpers";

describe("Users", () => {
    describe("GET /users/:id", () => {
        it("should return public user profile and 200", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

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
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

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

    describe("PATCH /users/me", () => {
        it("should update user and return 200", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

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
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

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
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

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
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({});

            expect(response.status).toBe(400);
        });

        it("should return 400 when email for update is the same as the current", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({ email: credentials.email });

            expect(response.status).toBe(400);
        });

        it("should return 400 when username for update is the same as the current", async () => {
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${user.body.token}`)
                .send({ username: credentials.username });

            expect(response.status).toBe(400);
        });

        it("should return 409 when email for update already exists", async () => {
            const firstUserCredentials = generateCredentials();

            await registerUser(firstUserCredentials);

            const secondUserCredentials = generateCredentials();

            const secondUser = await registerUser(secondUserCredentials);

            const response = await request(app)
                .patch("/users/me")
                .set("Authorization", `Bearer ${secondUser.body.token}`)
                .send({ email: firstUserCredentials.email });

            expect(response.status).toBe(409);
        });

        it("should return 409 when username for update already exists", async () => {
            const firstUserCredentials = generateCredentials();

            await registerUser(firstUserCredentials);

            const secondUserCredentials = generateCredentials();

            const secondUser = await registerUser(secondUserCredentials);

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
            const credentials = generateCredentials();

            const user = await registerUser(credentials);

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
