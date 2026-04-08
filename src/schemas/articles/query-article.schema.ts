import z from "zod";

export const queryArticleSchema = z.object({
    pageLimit: z.coerce.number().min(2).max(10).default(5),
    pageOffset: z.coerce.number().min(0).default(0),
});

export type QueryArticleDto = z.infer<typeof queryArticleSchema>;
