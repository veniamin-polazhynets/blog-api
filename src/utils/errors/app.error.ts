export class AppError extends Error {
    statusCode: number;
    reasonPhrase: string;

    constructor(statusCode: number, reasonPhrase: string, message: string) {
        super(message);

        this.statusCode = statusCode;
        this.reasonPhrase = reasonPhrase;
    }
}
