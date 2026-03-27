import { articlesRepository } from "../repositories/articles.repository";
import { ArticleResponse, PostArticleDto } from "../types/article";

export const articlesService = {
    async postArticle(dto: PostArticleDto): Promise<ArticleResponse> {
        return await articlesRepository.postArticle({
            title: dto.title,
            text: dto.text,
        });
    },
};
