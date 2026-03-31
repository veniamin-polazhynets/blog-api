import { AppError } from "./app.error";

export class BadRequestError extends AppError {
    constructor(message: string) {
        super(400, "Bad Request", message);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string) {
        super(401, "Unauthorized", message);
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string) {
        super(403, "Forbidden", message);
    }
}

export class NotFoundError extends AppError {
    constructor(message: string) {
        super(404, "Not Found", message);
    }
}

export class ConflictError extends AppError {
    constructor(message: string) {
        super(409, "Conflict", message);
    }
}
