import { Mail, MapPin, Phone, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function ContactSection() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Skontaktuj się z nami
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Masz pytanie, na które nie ma odpowiedzi w FAQ? Pisz
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-neutral-300/80 bg-white/90 p-6 shadow-sm backdrop-blur-sm sm:p-8 md:grid-cols-2">          
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <h2 className="text-base font-semibold text-neutral-900 sm:text-lg">Dane kontaktowe</h2>
              <p className="mt-1 text-xs text-neutral-500 sm:text-sm">Odpowiadamy na wiadomości najczęściej w ciągu 24–48 godzin.</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-neutral-700">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Telefon</p>
                  <p className="text-sm font-medium">+48 123 456 789</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-neutral-700">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Adres e-mail</p>
                  <p className="text-sm font-medium">kontakt@dyplomowa2026.pl</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-neutral-700">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Lokalizacja</p>
                  <p className="text-sm font-medium">Częstochowa, Polska</p>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-200 pt-4 text-xs text-neutral-400">
              Dostępność: Poniedziałek – Piątek, 09:00 – 17:00
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 sm:p-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                Wkrótce
              </div>
              <h2 className="mt-3 text-base font-semibold text-neutral-900 sm:text-lg">Newsletter</h2>
              <p className="mt-1 text-xs text-neutral-600 sm:text-sm">Zapisz się do newslettera, aby być na bieżąco z nowymi narzędziami do profilowania.</p>
            </div>

            <div className="mt-6 space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input type="email" placeholder="Twój adres e-mail" disabled
                  className="h-10 rounded-lg border-neutral-200 bg-white text-xs disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:opacity-75 sm:text-sm"/>
                <Button type="button" disabled
                  className="h-10 shrink-0 gap-1.5 rounded-lg font-medium disabled:cursor-not-allowed disabled:opacity-60">
                  <Send className="h-3.5 w-3.5"/>
                  Zapisz się
                </Button>
              </div>
              <p className="text-[11px] text-neutral-400">Formularz newslettera jest obecnie nieaktywny na etapie wdrażania modułu.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}