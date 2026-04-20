export interface UserRow {
    id: number;
    email: string;
    username: string;
    password_hash: string;
    created_at: string;
}

export interface ArticleRow {
    id: number;
    title: string;
    text: string;
    author_id: number;
    created_at: string;
}

export interface ArticleJoinRow {
    id: number;
    title: string;
    text: string;
    author_id: number;
    username: string;
    created_at: string;
}
