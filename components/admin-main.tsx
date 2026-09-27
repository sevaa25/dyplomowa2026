import Link from "next/link"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { buttonVariants } from "@/components/ui/button"

const dashboardCards = [
  {
    title: "Stworzone Testy",
    description:
      "Zobacz stworzone przez Ciebie wcześniej testy. W razie potrzeby możesz natychmiast je zmodyfikować.",
    href: "/admin/tests",
    imageSrc: "/createdtests.jpg",
    buttonLabel: "Przejdź do testów",
  },
  {
    title: "Śledzenie wyników",
    description:
      "Bądź na bieżąco ze swoimi użytkownikami. Zobacz jak przechodzą twoje testy oraz jakie uzyskują wyniki.",
    href: "/admin/monitoring",
    imageSrc: "/monitoring.jpg",
    buttonLabel: "Zobacz wyniki",
  },
  {
    title: "Masz nowy pomysł?",
    description:
      "Utwórz absolutnie nowy test, żeby pomóc użytkownikom poszerzyć zrozumienie swojej osobowości.",
    href: "/admin/tests",
    imageSrc: "/newtest.jpeg",
    buttonLabel: "Nowy test",
  },
]

export default function AdminMain() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-7xl grid-cols-1 overflow-hidden rounded-[2.5rem] border border-navy/40 bg-navy-dark shadow-2xl divide-y divide-navy/40 md:grid-cols-3 md:divide-y-0 md:divide-x">
        {dashboardCards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="group flex flex-col transition-colors"
          >
            <div className="relative h-60 overflow-hidden w-full bg-neutral-900 sm:h-64 md:h-72">
              <Image
                src={card.imageSrc}
                alt={card.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>

            <div className="flex flex-1 flex-col bg-navy p-6 transition-colors duration-200 group-hover:bg-navy-hover">
              <div>
                <h3 className="text-center text-lg font-bold tracking-tight text-gold sm:text-xl">
                  {card.title}
                </h3>

                <Separator className="my-2.5 bg-gold/20" />

                <p className="text-sm leading-relaxed text-ice/85">
                  {card.description}
                </p>
              </div>

              <div className="mt-auto flex justify-center pt-5">
                <span className={buttonVariants({ variant: "maroon", size: "lg" })}>
                  {card.buttonLabel}
                </span>
              </div>
            </div>
          </Link>
          ))}
      </div>
    </section>
  )
}