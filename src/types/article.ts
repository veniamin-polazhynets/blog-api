export interface Article {
    id: number;
    title: string;
    text: string;
    authorId: number;
    createdAt: string;
}

export interface ArticleResponse {
    id: number;
    title: string;
    text: string;
    authorId: number;
    createdAt: string;
}

export interface ArticleWithAuthor {
    id: number;
    title: string;
    text: string;
    author: {
        id: number;
        username: string;
    };
    createdAt: string;
}

export interface CreateArticleDao {
    title: string;
    text: string;
}

export interface QueryArticleDao {
    pageLimit: number;
    pageOffset: number;
    search?: string;
    creationDate?: Date;
    sort?: "createdAt" | "title";
    order?: "asc" | "desc";
}

export interface ArticleArrayResponse {
    data: ArticleResponse[];
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        pageSize: number;
    };
}

export interface UpdateArticleDao {
    title?: string;
    text?: string;
}
