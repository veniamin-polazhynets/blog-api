import { QueryArticleDto } from "../schemas/articles/query-article.schema";

declare global {
    namespace Express {
        interface Request {
            user: { id: number };
            validatedQuery?: QueryArticleDto;
        }
    }
}

export {};
