import { NextFunction, Request, Response } from "express";

export const articleValidation = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const { title, text } = req.body;

    if (typeof title !== "string") {
        return res
            .status(400)
            .json({ error: "Article title must be a string" });
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle === "") {
        return res.status(400).json({ error: "Article title is required" });
    }

    if (trimmedTitle.length > 100) {
        return res.status(400).json({ error: "Article title is too long" });
    }

    if (trimmedTitle.length < 3) {
        return res.status(400).json({ error: "Article title is too short" });
    }

    if (typeof text !== "string") {
        return res.status(400).json({ error: "Article text must be a string" });
    }

    const trimmedText = text.trim();

    if (trimmedText === "") {
        return res.status(400).json({ error: "Article text is required" });
    }

    if (trimmedText.length > 10000) {
        return res.status(400).json({ error: "Article text is too long" });
    }

    if (trimmedText.length < 100) {
        return res.status(400).json({ error: "Article text is too short" });
    }

    req.body.title = trimmedTitle;
    req.body.text = trimmedText;

    next();
};
