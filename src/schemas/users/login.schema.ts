import * as z from "zod";

export const loginSchema = z.object({
    login: z.string().trim().min(3).max(255),
    password: z.string().min(8).max(60),
});

export type LoginDto = z.infer<typeof loginSchema>;
