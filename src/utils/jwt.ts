import jsonwebtoken from "jsonwebtoken";
import { JWT_SECRET } from "../config/config";
import { JwtPayload } from "../types/jwt";

export const jwt = {
    createToken(userId: number) {
        return jsonwebtoken.sign({ userId }, JWT_SECRET, { expiresIn: "1h" });
    },

    verifyToken(token: string): JwtPayload {
        const payload = jsonwebtoken.verify(token, JWT_SECRET);

        return payload as JwtPayload;
    },
};
