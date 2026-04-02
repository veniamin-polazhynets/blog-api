import * as z from "zod";

export const registrationSchema = z.object({
    email: z.email().trim().toLowerCase().max(255),
    username: z.string().trim().min(3).max(30),
    password: z.string().min(8).max(60),
});

export type RegistrationDto = z.infer<typeof registrationSchema>;
