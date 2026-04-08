export interface User {
    id: number;
    email: string;
    username: string;
    passwordHash: string;
    createdAt: string;
}

export interface UserResponse {
    id: number;
    email: string;
    username: string;
    createdAt: string;
}

export interface UserLoginResponse extends UserResponse {
    token: string;
}

export interface CreateUserDao {
    email: string;
    username: string;
    passwordHash: string;
}

export interface UpdateUserDao {
    email?: string;
    username?: string;
}
