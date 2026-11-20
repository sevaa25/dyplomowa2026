import Link from "next/link"
import Image from "next/image"
import { ArrowRight, PlusCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import TestCategorySelect from "../shared/test-category-selector"
import { cn } from "@/lib/utils"
import { auth } from "@/auth"

export default async function MainTab() {
    const session = await auth();
    const isAdmin = session?.user.rola === "ADMIN";
    return (
        <section className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 lg:px-10">
            <div className="w-full max-w-screen-2xl overflow-hidden rounded-3xl border border-navy/25 bg-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)]">
            
                <div className="grid grid-cols-1 border-b-2 border-navy/20 md:grid-cols-10">
                    <div className="relative min-h-[260px] w-full bg-navy-dark md:col-span-3 md:min-h-[360px] lg:min-h-[400px]">
                        <Image src="/createdtests.jpg" alt="Profilowanie psychologiczne" fill sizes="(max-width: 768px) 100vw, 30vw"
                            className="object-cover" priority/>
                    </div>

                    <div className="flex flex-col justify-between p-8 sm:p-10 lg:p-14 md:col-span-7">
                        <div className="space-y-4">
                            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
                                dyplomowa2026: najlepsza platforma do profilowania psychologicznego.
                            </h1>
                            <p className="max-w-3xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                                W Państwa dyspocyzji testy wspomagające wszechstronne profilowanie psychologiczne: od reakcji sytuacyjnych
                                do zdolności poznawczych.
                            </p>
                        </div>

                        <div className="mt-8 flex justify-end">
                            <Button variant="maroon" className="h-12 rounded-xl px-8 shadow-md sm:text-base">
                                <Link href="/tests" className="flex items-center gap-2">
                                    ROZPOCZNIJ
                                    <ArrowRight className="h-5 w-5" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>

                <div className={cn("grid grid-cols-1", isAdmin && "divide-y-2 divide-navy/20 lg:grid-cols-12 lg:divide-y-0 lg:divide-x-2")}>
                    <div className={cn("flex flex-col", isAdmin && "lg:col-span-9")}>
                        <div className="border-b border-navy/15 bg-neutral-100/90 px-6 py-4 sm:px-8 sm:py-5 text-center">
                            <h2 className="text-lg font-extrabold uppercase tracking-wider text-neutral-900 sm:text-xl">Sprawdź siebie</h2>
                        </div>

                        <div className="flex-1"><TestCategorySelect size="sm" mode="filter" /></div>
                    </div>

                    {isAdmin && (
                        <div className="flex flex-col lg:col-span-3 text-center">
                            <div className="border-b border-navy/15 bg-neutral-100/90 px-6 py-4 sm:px-8 sm:py-5">
                                <h2 className="text-lg font-extrabold uppercase tracking-wider text-neutral-900 sm:text-xl">Sprawdź innych</h2>
                            </div>

                            <div className="flex flex-1 flex-col items-center justify-center bg-navy/5 p-6 text-center sm:p-8">
                                <p className="mb-5 max-w-xs text-sm leading-relaxed text-neutral-600">
                                    Utwórz i opublikuj nowy test badawczy dla użytkowników platformy. Śledź wyniki.
                                </p>
                                <Button variant="maroon" className="h-11 rounded-xl px-6 text-sm font-semibold shadow-md">
                                    <Link href="/admin/" className="flex items-center gap-2">
                                    <PlusCircle className="h-4 w-4" />
                                        Admin Panel
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}