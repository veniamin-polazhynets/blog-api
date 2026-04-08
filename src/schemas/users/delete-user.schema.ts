import * as z from "zod";

export const deleteUserSchema = z.object({
    password: z.string().min(8).max(60),
});

export type DeleteUserDto = z.infer<typeof deleteUserSchema>;
