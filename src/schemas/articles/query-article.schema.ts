import z from "zod";

export const queryArticleSchema = z.object({
    pageLimit: z.coerce.number().min(2).max(10).default(5),
    pageOffset: z.coerce.number().min(0).default(0),
    search: z.string().trim().optional(),
    creationDate: z.coerce.date().optional(),
    sort: z.enum(["createdAt", "title"]).default("createdAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
});

export type QueryArticleDto = z.infer<typeof queryArticleSchema>;
