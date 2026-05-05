import { RegistrationDto } from "../schemas/users/registration.schema";
import request, { Response } from "supertest";
import { app } from "../app";
import { CreateArticleDto } from "../schemas/articles/create-article.schema";

export const generateCredentials = () => {
    const random = Date.now().toString();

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

export const createUser = async () => {
    const credentials = generateCredentials();

    const user = await registerUser(credentials);

    return { credentials, user };
};

const randomText = (length: number) => {
    let result = "";
    let characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let charactersLength = characters.length;

    for (let i = 0; i < length; i++) {
        result += characters.charAt(
            Math.floor(Math.random() * charactersLength),
        );
    }

    return result;
};

export const generateArticleData = (
    titleLength: number,
    textLength: number,
) => {
    const articleData = {
        title: `${randomText(titleLength)}`,
        text: `${randomText(textLength)}`,
    };

    return articleData;
};

export const generateFixedArticleData = (repeatableString: string) => {
    const fixedArticleData = {
        title: `${repeatableString}`.repeat(3),
        text: `${repeatableString}`.repeat(100),
    };

    return fixedArticleData;
};

export const createArticle = async (
    token: string,
    articleData: Partial<CreateArticleDto>,
) => {
    const article = await request(app)
        .post("/articles")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: articleData.title,
            text: articleData.text,
        });

    return article;
};

export const createManyArticles = async (count: number, token: string) => {
    for (let i = 0; i < count; i++) {
        await createArticle(token, generateArticleData(3, 100));
    }
};

export const createArticlesHelper = async (count = 10) => {
    const { user } = await createUser();

    await createManyArticles(count, user.body.token);

    return {
        user,
        token: user.body.token,
    };
};

export const expectArticlesListBody = (
    response: Response,
    dataLength?: number,
) => {
    expect(response.body).toHaveProperty("data");
    expect(response.body).toHaveProperty("meta");
    if (dataLength !== undefined) {
        expect(response.body.data.length).toBe(dataLength);
    } else {
        expect(response.body.data).toEqual([]);
    }
};

export const expectArticlesListMeta = (
    response: Response,
    totalItems?: number,
    totalPages?: number,
    currentPage?: number,
    pageSize?: number,
) => {
    expect(response.body.meta).toHaveProperty("totalItems");
    expect(response.body.meta).toHaveProperty("totalPages");
    expect(response.body.meta).toHaveProperty("currentPage");
    expect(response.body.meta).toHaveProperty("pageSize");
    if (totalItems !== undefined) {
        expect(response.body.meta.totalItems).toBe(totalItems);
    }
    if (totalPages !== undefined) {
        expect(response.body.meta.totalPages).toBe(totalPages);
    }
    if (currentPage !== undefined) {
        expect(response.body.meta.currentPage).toBe(currentPage);
    }
    if (pageSize !== undefined) {
        expect(response.body.meta.pageSize).toBe(pageSize);
    }
};

export const testUnauthorizedCases = (
    method: "post" | "get" | "patch" | "delete",
    url: string | (() => Promise<string>),
) => {
    const getUrl = async () => {
        if (typeof url === "string") {
            return url;
        }
        return await url();
    };

    it("should return 401 when there's no authorization header", async () => {
        const url = await getUrl();

        const response = await request(app)[method](url);

        expect(response.status).toBe(401);
    });

    it("should return 401 when authorization type is invalid", async () => {
        const url = await getUrl();

        const credentials = generateCredentials();

        const user = await registerUser(credentials);

        const response = await request(app)
            [method](url)
            .set("Authorization", `Basic ${user.body.token}`);

        expect(response.status).toBe(401);
    });

    it("should return 401 when token is not provided", async () => {
        const url = await getUrl();

        const credentials = generateCredentials();

        await registerUser(credentials);

        const response = await request(app)
            [method](url)
            .set("Authorization", `Bearer `);

        expect(response.status).toBe(401);
    });

    it("should return 401 when token is invalid or expired", async () => {
        const url = await getUrl();

        const credentials = generateCredentials();

        const user = await registerUser(credentials);

        const response = await request(app)
            [method](url)
            .set("Authorization", `Bearer ${user.body.token + 1}`);

        expect(response.status).toBe(401);
    });

    it("should return 401 when user no longer exists", async () => {
        const url = await getUrl();

        const credentials = generateCredentials();

        const user = await registerUser(credentials);

        await request(app)
            .delete("/users/me")
            .set("Authorization", `Bearer ${user.body.token}`)
            .send({ password: credentials.password });

        const response = await request(app)
            [method](url)
            .set("Authorization", `Bearer ${user.body.token}`);

        expect(response.status).toBe(401);
    });
};
