"use client"

import { signup } from "@/actions/auth"
import { useActionState } from "react"

export default function Register(){
    const [state, formData, isPending] = useActionState(signup, undefined);
    return(
        <div>
            <h1>Utwórz nowego użytkownika</h1>
            <div>
                <form action={formData}>
                    <input name="name" type="text" placeholder="Imię użytkownika"/>
                    <input name="email" type="text" placeholder="Email użytkownika"/>
                    <input name="password" type="password" placeholder="Hasło"/>
                    <input name="passwordRepeat" type="password" placeholder="Powtórz Hasło"/>
                    <button type="submit" disabled={isPending}>{isPending ? "Tworzenie konta" : "Załóż konto"}</button>
                    <p>{state?.error}</p>
                </form>
            </div>
        </div>
    )
}