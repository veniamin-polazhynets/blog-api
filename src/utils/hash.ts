import bcr from "bcrypt";
import {} from "../types/jwt";
import { JwtPayload } from "jsonwebtoken";

export const bcrypt = {
    async hashPassword(password: string): Promise<string> {
        const hash = await bcr.hash(password, 10);

        return hash;
    },

    async comparePasswords(password: string, hash: string): Promise<boolean> {
        return await bcr.compare(password, hash);
    },
};
