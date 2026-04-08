import { NextFunction, Request, Response } from "express";
import { ZodError, ZodType } from "zod";
import { BadRequestError } from "../utils/errors/http.errors";

export const validateBody =
    (schema: ZodType) => (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = schema.parse(req.body);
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
