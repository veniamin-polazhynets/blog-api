import { usersRepository } from "../repositories/users.repository";
import { LoginDto } from "../schemas/users/login.schema";
import { RegistrationDto } from "../schemas/users/registration.schema";
import { UserLoginResponse } from "../types/user";
import {
    BadRequestError,
    ConflictError,
    UnauthorizedError,
} from "../utils/errors/http.errors";
import { bcrypt } from "../utils/hash";
import { jwt } from "../utils/jwt";

export const authService = {
    async registration(dto: RegistrationDto): Promise<UserLoginResponse> {
        const existingEmail = await usersRepository.findUserByEmail(dto.email);

        if (existingEmail) {
            throw new ConflictError("This email already exists");
        }

        const existingUsername = await usersRepository.findUserByUsername(
            dto.username,
        );

        if (existingUsername) {
            throw new ConflictError("This username already exists");
        }

        const hashedPassword = await bcrypt.hashPassword(dto.password);

        const user = await usersRepository.createUser({
            email: dto.email,
            username: dto.username,
            password_hash: hashedPassword,
        });

        const token = jwt.createToken(user.id);

        return {
            id: user.id,
            email: user.email,
            username: user.username,
            created_at: user.created_at,
            token: token,
        };
    },

    async login(dto: LoginDto): Promise<string> {
        const isEmail = dto.login.includes("@");

        if (!isEmail && dto.login.length > 30) {
            throw new BadRequestError("Username is too long");
        }

        const user = isEmail
            ? await usersRepository.findUserByEmail(dto.login.toLowerCase())
            : await usersRepository.findUserByUsername(dto.login);

        if (!user) {
            throw new UnauthorizedError("Invalid credentials");
        }

        const isPasswordValid = await bcrypt.comparePasswords(
            dto.password,
            user.password_hash,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedError("Invalid credentials");
        }

        const token = jwt.createToken(user.id);

        return token;
    },
};
