import express from "express";
import { articlesRouter } from "./routers/articles.router";

const app = express();
app.use(express.json());

app.use("/articles", articlesRouter);

app.listen(5000, () => console.log("Server is running on PORT 5000"));
