import { articlesRepository } from "../repositories/articles.repository";
import { CreateArticleDto } from "../schemas/articles/create-article.schema";
import { ArticleResponse } from "../types/article";

export const articlesService = {
    async postArticle(dto: CreateArticleDto): Promise<ArticleResponse> {
        return await articlesRepository.postArticle({
            title: dto.title,
            text: dto.text,
        });
    },
};
