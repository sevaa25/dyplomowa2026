import {z} from "zod";

export const LoginValidationSchema = z.object({
    email: z.email("Nieprawidłowy format maila"),
    password: z.string().min(8, "Minimalna długość hasła: 8")
})

export type LoginValidationInput = z.infer<typeof LoginValidationSchema>