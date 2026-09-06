"use server"

import { signIn, signOut } from "@/auth"
import { LoginValidationSchema } from "@/lib/validations/auth"
import { AuthError } from "next-auth"


export const githublogin = async() => {
    await signIn("github", {redirectTo: "/"})
    
}

export const googlelogin = async() => {
    await signIn("google", {redirectTo: "/"})
    
}

export const credentialslogin = async (prevState: { error?: string } | undefined, formData: FormData) => {
  const rawData = Object.fromEntries(formData);
  const validatedFields = LoginValidationSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { error: "Nieprawidłowe dane logowania." };
  }

  const { email, password } = validatedFields.data;

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Błędny e-mail lub hasło." };
        default:
          return { error: "Wystąpił błąd podczas logowania." };
      }
    }

    throw error;
  }
};

export const logout = async() => {
    await signOut({redirectTo: "/"})
}