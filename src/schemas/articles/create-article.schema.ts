import * as z from "zod";

export const createArticleSchema = z.object({
    title: z.string().trim().min(3).max(100),
    text: z.string().trim().min(100).max(10000),
});

export type CreateArticleDto = z.infer<typeof createArticleSchema>;
