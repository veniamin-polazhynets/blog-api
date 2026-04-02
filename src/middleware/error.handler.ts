import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors/app.error";
import { NODE_ENV } from "../config/config";

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const isDev = NODE_ENV === "development";

    if (isDev) {
        console.error(error);
    }

    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            statusCode: error.statusCode,
            reasonPhrase: error.reasonPhrase,
            error: error.message,
            ...(isDev && { stack: error.stack }),
        });
    }

    return res.status(500).json({
        error: "Internal server error",
        ...(isDev && { stack: error.stack }),
    });
};
