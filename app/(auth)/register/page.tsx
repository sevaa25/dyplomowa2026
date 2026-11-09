"use client"

import { useActionState } from "react"
import Link from "next/link"
import { signup } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function Register() {
  const [state, formData, isPending] = useActionState(signup, undefined)

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-dark px-4 py-8 text-ice">
      <div className="w-full max-w-md rounded-2xl border border-ice/20 bg-navy p-6 shadow-2xl sm:p-8">
        
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Utwórz nowe konto</h1>
          <p className="mt-1 text-xs text-ice/70 sm:text-sm">Dołącz do platformy profilowania psychologicznego</p>
        </div>

        <form action={formData} className="mt-6 space-y-3.5">
          <Input name="name" type="text" placeholder="Imię użytkownika" required
            className="h-10 border-ice/20 bg-navy-dark/60 text-white placeholder:text-ice/40 focus-visible:border-gold focus-visible:ring-1 focus-visible:ring-gold"/>

          <Input name="email" type="email" placeholder="Email użytkownika" required
            className="h-10 border-ice/20 bg-navy-dark/60 text-white placeholder:text-ice/40 focus-visible:border-gold focus-visible:ring-1 focus-visible:ring-gold"/>

          <Input name="password" type="password" placeholder="Hasło" required
            className="h-10 border-ice/20 bg-navy-dark/60 text-white placeholder:text-ice/40 focus-visible:border-gold focus-visible:ring-1 focus-visible:ring-gold"/>

          <Input name="passwordRepeat" type="password" placeholder="Powtórz hasło" required
            className="h-10 border-ice/20 bg-navy-dark/60 text-white placeholder:text-ice/40 focus-visible:border-gold focus-visible:ring-1 focus-visible:ring-gold"/>

          <Button type="submit" disabled={isPending} className="h-10 w-full bg-gold font-semibold text-black transition-colors hover:bg-gold/90 disabled:opacity-60">
            {isPending ? "Tworzenie konta..." : "Załóż konto"}
          </Button>

          {state?.error && (
            <p className="text-center text-xs font-medium text-rose-400">
              {state.error}
            </p>
          )}
        </form>

        <div className="mt-6 border-t border-ice/10 pt-4 text-center">
          <Link href="/" className="text-xs text-ice/80 transition-colors hover:text-white hover:underline">Posiadasz już konto? Zaloguj się!</Link>
        </div>

      </div>
    </main>
  )
}