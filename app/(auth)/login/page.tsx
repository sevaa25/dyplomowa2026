"use client"

import { useActionState } from "react"
import Link from "next/link"
import { credentialslogin } from "@/actions/auth"
import SignInButton from "@/components/auth/sign-in-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

export default function Home() {
  const [state, formAction, isPending] = useActionState(credentialslogin, undefined)

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-dark px-4 py-8 text-ice">
      <div className="w-full max-w-md rounded-2xl border border-ice/20 bg-navy p-6 shadow-2xl sm:p-8">
        
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Witamy na platformie</h1>
          <p className="mt-1 text-xs text-ice/70 sm:text-sm">Profilowanie psychologiczne i analiza cech</p>
        </div>

        <div className="mt-6 space-y-3">
          <span className="block text-center text-xs font-semibold uppercase tracking-wider text-ice/60">Logowanie społecznościowe</span>
          <SignInButton />
        </div>

        <div className="relative my-6 flex items-center justify-center">
          <Separator className="bg-ice/20" />
          <span className="absolute bg-navy px-3 text-xs font-medium uppercase tracking-wider text-ice/50">lub</span>
        </div>

        <div className="space-y-4">
          <span className="block text-center text-xs font-semibold uppercase tracking-wider text-ice/60">Konto dyplomowa2026</span>

          <form action={formAction} className="space-y-3">
            <Input name="email" type="text" placeholder="Email użytkownika" required
              className="h-10 border-ice/20 bg-navy-dark/60 text-white placeholder:text-ice/40 focus-visible:border-gold focus-visible:ring-1 focus-visible:ring-gold"/>

            <Input name="password" type="password" placeholder="Hasło" required
              className="h-10 border-ice/20 bg-navy-dark/60 text-white placeholder:text-ice/40 focus-visible:border-gold focus-visible:ring-1 focus-visible:ring-gold"/>

            <Button type="submit" disabled={isPending} className="h-10 w-full bg-gold font-semibold text-black transition-colors hover:bg-gold/90 disabled:opacity-60">
              {isPending ? "Logowanie..." : "Zaloguj się"}
            </Button>

            {state?.error && (
              <p className="text-center text-xs font-medium text-rose-400">
                {state.error}
              </p>
            )}
          </form>
        </div>

        <div className="mt-6 border-t border-ice/10 pt-4 text-center">
          <Link href="/register" className="text-xs text-ice/80 transition-colors hover:text-white hover:underline">
            Nie posiadasz konta? Zarejestruj się!
          </Link>
        </div>
      </div>
    </main>
  )
}