import { usersRepository } from "../repositories/users.repository";
import { DeleteUserDto } from "../schemas/users/delete-user.schema";
import { UpdateUserDto } from "../schemas/users/update-user.schema";
import { UserResponse } from "../types/user";
import {
    BadRequestError,
    ConflictError,
    NotFoundError,
    UnauthorizedError,
} from "../utils/errors/http.errors";
import { bcrypt } from "../utils/hash";

export const usersService = {
    async getPublicUserProfile(
        userId: number,
    ): Promise<Omit<UserResponse, "email">> {
        const user = await usersRepository.findUserById(userId);

        if (!user) {
            throw new NotFoundError("User not found");
        }

        return {
            id: user.id,
            username: user.username,
            createdAt: user.createdAt,
        };
    },

    async getCurrentUserProfile(userId: number): Promise<UserResponse> {
        const user = await usersRepository.findUserById(userId);

        if (!user) {
            throw new NotFoundError("User not found");
        }

        return {
            id: user.id,
            email: user.email,
            username: user.username,
            createdAt: user.createdAt,
        };
    },

    async updateUserProfile(
        userId: number,
        dto: UpdateUserDto,
    ): Promise<UserResponse> {
        const user = await usersRepository.findUserById(userId);

        if (!user) {
            throw new NotFoundError("User not found");
        }

        if (dto.email === undefined && dto.username === undefined) {
            throw new BadRequestError("Nothing to update");
        }

        if (dto.email && dto.email === user.email) {
            throw new BadRequestError("You are already using this email");
        }

        if (dto.username && dto.username === user.username) {
            throw new BadRequestError("You are already using this username");
        }

        if (dto.email) {
            const existing = await usersRepository.findUserByEmail(dto.email);
            if (existing && existing.id !== userId) {
                throw new ConflictError("User with this email already exists");
            }
        }

        if (dto.username) {
            const existing = await usersRepository.findUserByUsername(
                dto.username,
            );
            if (existing && existing.id !== userId) {
                throw new ConflictError(
                    "User with this username already exists",
                );
            }
        }

        const updatedUser = await usersRepository.updateUser(userId, dto);

        if (!updatedUser) {
            throw new NotFoundError("User not found");
        }

        return {
            id: updatedUser.id,
            email: updatedUser.email,
            username: updatedUser.username,
            createdAt: updatedUser.createdAt,
        };
    },

    async deleteUserProfile(
        userId: number,
        dto: DeleteUserDto,
    ): Promise<{ deletedUserId: number }> {
        const user = await usersRepository.findUserById(userId);

        if (!user) {
            throw new NotFoundError("User not found");
        }

        const areHashesEqual = await bcrypt.comparePasswords(
            dto.password,
            user.passwordHash,
        );

        if (areHashesEqual === false) {
            throw new UnauthorizedError("Invalid password");
        }

        const deletedUserId = await usersRepository.deleteUser(userId);

        return { deletedUserId };
    },
};
