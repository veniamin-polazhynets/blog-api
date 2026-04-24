import request from "supertest";
import { app } from "../app";
import { pool } from "../db/db";
import { RegistrationDto } from "../schemas/users/registration.schema";

const generateCredentials = () => {
    const random = +Date.now() + Math.random();

    const credentials = {
        email: `user${random}@gmail.com`,
        username: `User${random}`,
        password: `${random}`,
    };

    return credentials;
};

const registerUser = async (credentials: RegistrationDto) => {
    const user = await request(app).post("/auth/register").send({
        email: credentials.email,
        username: credentials.username,
        password: credentials.password,
    });

    return user;
};

describe("Auth", () => {
    describe("POST /auth/register", () => {
        it("should create user and return 201", async () => {
            const credentials = generateCredentials();

            const response = await registerUser(credentials);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty("id");
            expect(response.body).toHaveProperty("email");
            expect(response.body).toHaveProperty("username");
            expect(response.body).toHaveProperty("createdAt");
            expect(response.body).toHaveProperty("token");
        });

        it("should return 400 when email is invalid", async () => {
            const response = await request(app).post("/auth/register").send({
                email: "@gmail.com",
                username: "User",
                password: "12345678",
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when username is invalid", async () => {
            const response = await request(app).post("/auth/register").send({
                email: "user@gmail.com",
                username: "U",
                password: "12345678",
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when password is invalid", async () => {
            const response = await request(app).post("/auth/register").send({
                email: "user@gmail.com",
                username: "User",
                password: "123",
            });

            expect(response.status).toBe(400);
        });

        it("should return 409 when email already exists", async () => {
            const firstUser = generateCredentials();

            await registerUser(firstUser);

            const secondUser = generateCredentials();

            const response = await request(app).post("/auth/register").send({
                email: firstUser.email,
                username: secondUser.username,
                password: secondUser.password,
            });

            expect(response.status).toBe(409);
        });
    });

    describe("POST /auth/login", () => {
        it("should generate token and return 200", async () => {
            const credentials = generateCredentials();

            await registerUser(credentials);

            const username = credentials.username;
            const password = credentials.password;

            const response = await request(app).post("/auth/login").send({
                login: username,
                password: password,
            });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty("token");
        });

        it("should return 400 when username is invalid", async () => {
            const credentials = generateCredentials();

            await registerUser(credentials);

            const response = await request(app).post("/auth/login").send({
                login: "U",
                password: credentials.password,
            });

            expect(response.status).toBe(400);
        });

        it("should return 400 when password is invalid", async () => {
            const credentials = generateCredentials();

            await registerUser(credentials);

            const response = await request(app).post("/auth/login").send({
                login: credentials.email,
                password: "123",
            });

            expect(response.status).toBe(400);
        });

        it("should return 401 when email does not exist", async () => {
            const credentials = generateCredentials();

            await registerUser(credentials);

            const response = await request(app).post("/auth/login").send({
                login: "user@gmail.com",
                password: credentials.password,
            });

            expect(response.status).toBe(401);
        });

        it("should return 401 when username does not exist", async () => {
            const credentials = generateCredentials();

            await registerUser(credentials);

            const response = await request(app).post("/auth/login").send({
                login: "User",
                password: credentials.password,
            });

            expect(response.status).toBe(401);
        });

        it("should return 401 when password is invalid", async () => {
            const credentials = generateCredentials();

            await registerUser(credentials);

            const response = await request(app).post("/auth/login").send({
                login: credentials.email,
                password: "12345678",
            });

            expect(response.status).toBe(401);
        });
    });
});

afterEach(async () => {
    await pool.query("TRUNCATE articles, users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
    await pool.end();
});
