import {z} from "zod";

export const LoginValidationSchema = z.object({
    email: z.email("Nieprawidłowy format maila"),
    password: z.string().min(8, "Minimalna długość hasła: 8")
})

export const RegistrationValidationSchema = z.object({
    name: z.string().min(1,"Brak imienia"),
    email: z.email("Nieprawidłowy format maila"),
    password: z.string().min(8, "Minimalna długość hasła: 8"),
    passwordRepeat: z.string()
})
.refine((data) => data.password === data.passwordRepeat, {
    message: "Hasła muszą być identyczne",
    path: ["passwordRepeat"],
})

export type LoginValidationInput = z.infer<typeof LoginValidationSchema>
export type RegistrationValidationInput = z.infer<typeof RegistrationValidationSchema>