import NavBar from "@/components/admin/shared/admin-navbar";
import Footer from "@/components/footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger} from "@/components/ui/accordion"
import { FAQ_ITEMS } from "@/data/faq-data";

export default async function FAQ() {

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
        <section className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-3xl">
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">Najczęściej zadawane pytania</h1>
                    <p className="mt-2 text-sm text-black-600">Odpowiedzi na kluczowe kwestie dotyczące działania platformy, badań i interpretacji wyników.</p>
                </div>

                <div className="rounded-2xl border border-neutral-300/80 bg-white/90 p-6 shadow-sm backdrop-blur-sm sm:p-8">
                    <Accordion className="w-full">
                        {FAQ_ITEMS.map((item) => (
                        <AccordionItem key={item.id} value={item.id} className="border-neutral-200">
                            <AccordionTrigger className="text-left text-sm font-semibold text-neutral-900 transition-all hover:no-underline hover:scale-[1.01] sm:text-base">
                            {item.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-xs leading-relaxed text-neutral-600 sm:text-sm">{item.answer}</AccordionContent>
                        </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </section>
      </main>
      <Footer/>
    </div>
  )
}