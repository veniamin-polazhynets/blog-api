import { articlesRepository } from "../repositories/articles.repository";
import { usersRepository } from "../repositories/users.repository";
import { CreateArticleDto } from "../schemas/articles/create-article.schema";
import { QueryArticleDto } from "../schemas/articles/query-article.schema";
import { UpdateArticleDto } from "../schemas/articles/update-article.schema";
import { ArticleArrayResponse, ArticleResponse } from "../types/article";
import {
    BadRequestError,
    ForbiddenError,
    NotFoundError,
} from "../utils/errors/http.errors";

const mathQueryOperations = {
    pagesCounter(totalItems: number, pageLimit: number) {
        return Math.ceil(totalItems / pageLimit);
    },

    currentPageCounter(pageOffset: number, pageLimit: number) {
        return Math.floor(pageOffset / pageLimit) + 1;
    },
};

export const articlesService = {
    async createArticle(
        userId: number,
        dto: CreateArticleDto,
    ): Promise<ArticleResponse> {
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
        const articles = await articlesRepository.findAllArticles(dto);
        const totalItems =
            await articlesRepository.countArticlesWithFilters(dto);

        const totalPages = mathQueryOperations.pagesCounter(
            totalItems,
            dto.pageLimit,
        );
        const currentPage = mathQueryOperations.currentPageCounter(
            dto.pageOffset,
            dto.pageLimit,
        );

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

    async getAllArticlesByUserId(
        userId: number,
        dto: QueryArticleDto,
    ): Promise<ArticleArrayResponse> {
        const user = await usersRepository.findUserById(userId);

        if (!user) {
            throw new NotFoundError("User not found");
        }

        const articles = await articlesRepository.findAllArticlesByAuthorId(
            userId,
            dto,
        );
        const totalItems =
            await articlesRepository.countArticlesByAuthorId(userId);

        const totalPages = mathQueryOperations.pagesCounter(
            totalItems,
            dto.pageLimit,
        );
        const currentPage = mathQueryOperations.currentPageCounter(
            dto.pageOffset,
            dto.pageLimit,
        );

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

    async getArticleById(articleId: number): Promise<ArticleResponse> {
        const article = await articlesRepository.findArticleById(articleId);

        if (!article) {
            throw new NotFoundError("Article not found");
        }

        return article;
    },

    async updateArticle(
        articleId: number,
        userId: number,
        dto: UpdateArticleDto,
    ): Promise<ArticleResponse> {
        const article = await articlesRepository.findArticleById(articleId);

        if (!article) {
            throw new NotFoundError("Article not found");
        }

        if (userId !== article.authorId) {
            throw new ForbiddenError("You can't edit this article");
        }

        if (dto.title === undefined && dto.text === undefined) {
            throw new BadRequestError("Nothing to update");
        }

        const updatedArticle = await articlesRepository.updateArticle(
            articleId,
            userId,
            dto,
        );

        if (!updatedArticle) {
            throw new NotFoundError("Article not found");
        }

        return updatedArticle;
    },

    async deleteArticle(articleId: number, userId: number): Promise<boolean> {
        const article = await articlesRepository.findArticleById(articleId);

        if (!article) {
            throw new NotFoundError("Article not found");
        }

        if (userId !== article.authorId) {
            throw new ForbiddenError("You can't edit this article");
        }

        const result = await articlesRepository.deleteArticle(
            articleId,
            userId,
        );

        return result;
    },
};
