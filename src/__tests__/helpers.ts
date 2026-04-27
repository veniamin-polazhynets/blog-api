import { RegistrationDto } from "../schemas/users/registration.schema";
import request from "supertest";
import { app } from "../app";

export const generateCredentials = () => {
    const random = +Date.now() + Math.random();

    const credentials = {
        email: `user${random}@gmail.com`,
        username: `User${random}`,
        password: `${random}`,
    };

    return credentials;
};

export const registerUser = async (credentials: RegistrationDto) => {
    const user = await request(app).post("/auth/register").send({
        email: credentials.email,
        username: credentials.username,
        password: credentials.password,
    });

    return user;
};

export const testUnauthorizedCases = () => {
    it("should return 401 when there's no authorization header", async () => {
        generateCredentials();

        const response = await request(app).get("/users/me");

        expect(response.status).toBe(401);
    });

    it("should return 401 when authorization type is invalid", async () => {
        const credentials = generateCredentials();

        const user = await registerUser(credentials);

        const response = await request(app)
            .get("/users/me")
            .set("Authorization", `Basic ${user.body.token}`);

        expect(response.status).toBe(401);
    });

    it("should return 401 when token is not provided", async () => {
        const credentials = generateCredentials();

        await registerUser(credentials);

        const response = await request(app)
            .get("/users/me")
            .set("Authorization", `Bearer `);

        expect(response.status).toBe(401);
    });

    it("should return 401 when token is invalid or expired", async () => {
        const credentials = generateCredentials();

        const user = await registerUser(credentials);

        const response = await request(app)
            .get("/users/me")
            .set("Authorization", `Bearer ${user.body.token + 1}`);

        expect(response.status).toBe(401);
    });

    it("should return 401 when user no longer exists", async () => {
        const credentials = generateCredentials();

        const user = await registerUser(credentials);

        await request(app)
            .delete("/users/me")
            .set("Authorization", `Bearer ${user.body.token}`)
            .send({ password: credentials.password });

        const response = await request(app)
            .get("/users/me")
            .set("Authorization", `Bearer ${user.body.token}`);

        expect(response.status).toBe(401);
    });
};
