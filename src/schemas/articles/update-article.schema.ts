import z from "zod";
import { createArticleSchema } from "./create-article.schema";

export const updateArticleSchema = createArticleSchema.partial();

export type UpdateArticleDto = z.infer<typeof updateArticleSchema>;
