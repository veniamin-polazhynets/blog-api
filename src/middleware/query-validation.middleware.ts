import { NextFunction, Request, Response } from "express";
import { ZodError, ZodSchema } from "zod";
import { BadRequestError } from "../utils/errors/http.errors";
import { QueryArticleDto } from "../schemas/articles/query-article.schema";

export const validateQuery =
    (schema: ZodSchema) =>
    (req: Request, res: Response, next: NextFunction) => {
        try {
            const parsed = schema.parse(req.query);
            req.validatedQuery = parsed as QueryArticleDto;
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const message = error.issues
                    .map((e) => `${e.path.join(".")}: ${e.message}`)
                    .join("; ");

                return next(new BadRequestError(message));
            }

            return next(error);
        }
    };
