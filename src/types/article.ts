export interface CreateArticleDao {
    title: string;
    text: string;
}

export interface Article {
    id: number;
    title: string;
    text: string;
    created_at: string;
}

export interface ArticleResponse {
    id: number;
    title: string;
    text: string;
    created_at: string;
}
