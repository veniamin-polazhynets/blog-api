import express from "express";
import { articlesRouter } from "./routers/articles.router";
import { errorHandler } from "./middleware/error.handler";
import { authRouter } from "./routers/auth.router";
import { usersRouter } from "./routers/users.router";

export const app = express();
app.use(express.json());

app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/articles", articlesRouter);

app.use(errorHandler);
