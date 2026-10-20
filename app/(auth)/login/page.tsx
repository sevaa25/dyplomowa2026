"use client"
import { useActionState } from "react";
import { credentialslogin } from "@/actions/auth";
import SignInButton from "@/components/auth/sign-in-button";
import Link from "next/link";


export default function Home() {
  const [state, formAction, isPending] = useActionState(credentialslogin, undefined);
  return (
    <div>
      <h2>Witamy na platformie profilowania psychologicznego</h2>
      <div>
        <div>
            <h4>Logowanie za pośrednictwem konta w GitHub/Google</h4><br/>
            <SignInButton/><br/>
        </div>
        <div>
            <h4>Logowanie za pośrednictwem konta w dyplomowa2026</h4>
            <form action={formAction}>
                <input name="email" type="text" placeholder="Email użytkownika"/>
                <input name="password" type="password" placeholder="Hasło"/>
                <button type="submit" disabled={isPending}>{isPending ? "Logowanie..." : "Zaloguj się"}</button>
                <p>{state?.error}</p>
            </form>
        </div>
        <div>
          <Link href="/register"><p>Nie posiadasz konta? Zarejestruj się!</p></Link>
        </div>
      </div>
    </div>
  );
}
