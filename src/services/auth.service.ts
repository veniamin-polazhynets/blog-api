import { usersRepository } from "../repositories/users.repository";
import { RegistrationDto } from "../schemas/users/registration.schema";
import { UserResponse } from "../types/user";
import { ConflictError } from "../utils/errors/http.errors";
import { bcrypt } from "../utils/hash";
import { jwt } from "../utils/jwt";

export const authService = {
    async registration(dto: RegistrationDto): Promise<UserResponse> {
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
};
