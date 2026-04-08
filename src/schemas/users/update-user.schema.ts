import z from "zod";

export const updateUserSchema = z.object({
    email: z.email().trim().toLowerCase().max(255).optional(),
    username: z.string().trim().min(3).max(30).optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;
