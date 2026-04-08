import { articlesRepository } from "../repositories/articles.repository";
import { CreateArticleDto } from "../schemas/articles/create-article.schema";
import { QueryArticleDto } from "../schemas/articles/query-article.schema";
import { ArticleArrayResponse, ArticleResponse } from "../types/article";

export const articlesService = {
    async createArticle(userId: number, dto: CreateArticleDto) {
        const article = await articlesRepository.createArticle(userId, dto);
        return {
            id: article.id,
            title: article.title,
            text: article.text,
            authorId: article.authorId,
            createdAt: article.createdAt,
        };
    },

    async getAllArticles(dto: QueryArticleDto): Promise<ArticleArrayResponse> {
        const articles = await articlesRepository.getAllArticles(dto);
        const totalItems = await articlesRepository.countArticles();

        const totalPages = Math.ceil(totalItems / dto.pageLimit);
        const currentPage = Math.floor(dto.pageOffset / dto.pageLimit) + 1;

        return {
            data: articles,
            meta: {
                totalItems,
                totalPages,
                currentPage,
                pageSize: dto.pageLimit,
            },
        };
    },
};
