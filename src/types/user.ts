export interface CreateUserDao {
    email: string;
    username: string;
    password_hash: string;
}

export interface User {
    id: number;
    email: string;
    username: string;
    password_hash: string;
    created_at: string;
}

export interface UserResponse {
    id: number;
    email: string;
    username: string;
    created_at: string;
    token: string;
}
