import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../utils/errors/http.errors";
import { jwt } from "../utils/jwt";
import { usersRepository } from "../repositories/users.repository";

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return next(new UnauthorizedError("No authorization header"));
    }

    const [type, token] = authHeader.split(" ");

    if (type !== "Bearer") {
        return next(new UnauthorizedError("Invalid authorization type"));
    }

    if (!token) {
        return next(new UnauthorizedError("Token not provided"));
    }

    let payload;

    try {
        payload = jwt.verifyToken(token);
    } catch {
        return next(new UnauthorizedError("Invalid or expired token"));
    }

    const user = await usersRepository.findUserById(payload.userId);

    if (!user) {
        return next(new UnauthorizedError("User no longer exists"));
    }

    req.user = { id: user.id };

    next();
};
