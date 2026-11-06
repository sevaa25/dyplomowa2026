"use client"

import { useMemo, useState } from "react"
import { useForm, FormProvider, useWatch } from "react-hook-form"
import { CategoryItemDto, TestItemDto } from "@/lib/test-picker"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { TestFilter } from "@/components/shared/test-filter"

const TESTS_PER_PAGE = 7
const RECENCY_DAYS: Record<string, number> = { "1d": 1, "7d": 7, "30d": 30, "90d": 90 }

export interface TestFiltersFormValues {
  searchQuery: string
  appliedSearch: string
  selectedCategories: string[]
  testRecency: string
  testStatus: string
}

interface TestListProps {
  existingTests: TestItemDto[]
  existingCategories: CategoryItemDto[]
  isAdmin?: boolean
  baseHref?: string
}

export default function TestList({ existingTests, existingCategories, isAdmin = false}: TestListProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const methods = useForm<TestFiltersFormValues>({
    defaultValues: {
      searchQuery: "",
      appliedSearch: "",
      selectedCategories: [],
      testRecency: "",
      testStatus: "",
    },
  })
  const appliedSearch = useWatch({control: methods.control, name: "appliedSearch"})
  const selectedCategories = useWatch({control: methods.control, name: "selectedCategories"})
  const testRecency = useWatch({control: methods.control, name: "testRecency"})
  const testStatus = useWatch({control: methods.control, name: "testStatus"})
  const filteredTests = useMemo(() => {
    const now = new Date().getTime()

    return existingTests.filter((test) => {
      if (!isAdmin && test.Stan !== "OPUBLIKOWANY") return false
      if (isAdmin && testStatus && testStatus !== "ALL" && test.Stan !== testStatus) return false
      if (appliedSearch && !test.Nazwa.toLowerCase().includes(appliedSearch)) return false
      if ( selectedCategories.length > 0 && !test.KategorieTestu.some(({ Kategoria }) => selectedCategories.includes(Kategoria.KategoriaWartoscTekstowa))) {
        return false
      }
      if (testRecency && testRecency !== "all") {
        const maxDays = RECENCY_DAYS[testRecency]
        if (maxDays) {
          const testDate = new Date(test.updatedAt || test.createdAt).getTime()
          const diffInDays = (now - testDate) / (1000 * 60 * 60 * 24)
          if (diffInDays > maxDays) return false
        }
      }
      return true
    })
  }, [existingTests, isAdmin, testStatus, testRecency, appliedSearch, selectedCategories])

  const totalPages = Math.max(1, Math.ceil(filteredTests.length / TESTS_PER_PAGE))
  const paginatedTests = useMemo(() => {
    const start = (currentPage - 1) * TESTS_PER_PAGE
    return filteredTests.slice(start, start + TESTS_PER_PAGE)
  }, [filteredTests, currentPage])

  return (
    <FormProvider {...methods}>
      <section className="flex flex-1 flex-col items-center justify-start px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mb-4 w-full max-w-screen-2xl text-center">
          <h1 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
            {isAdmin ? "Panel Zarządzania Testami" : "Dostępne Testy Psychologiczne"}
          </h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            Przeglądaj bazę kwestionariuszy, filtruj po kategoriach lub wyszukaj konkretny test.
          </p>
        </div>

        <div className="grid w-full max-w-screen-2xl grid-cols-1 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white text-black shadow-xl lg:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-neutral-200/80 p-5 sm:p-7 lg:col-span-9 lg:border-b-0 lg:border-r">
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono font-medium text-neutral-600">Strona {currentPage} z {totalPages}</span>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon"
                      className="h-7 w-7 rounded-md bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} aria-label="Poprzednia strona">
                      <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
                    </Button>

                    <Button type="button" variant="ghost" size="icon"
                      className="h-7 w-7 rounded-md bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} aria-label="Następna strona">
                      <ChevronRight className="h-4 w-4 stroke-[2.5]" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {paginatedTests.length > 0 ? (
                  paginatedTests.map((test) => (
                    <article key={test.TestId}
                      className="group flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-md transition-all duration-200 hover:border-cyan-500 hover:bg-cyan-50/60">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-base font-bold text-blue-600 transition-colors hover:text-blue-800">{test.Nazwa}</h2>

                          <span className="rounded-md border border-neutral-200/80 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-700 shadow-2xs">
                            v{test.Wersja}
                          </span>

                          {isAdmin && (
                            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-2xs ${
                                test.Stan === "OPUBLIKOWANY" ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                              {test.Stan}
                            </span>
                          )}
                        </div>

                        <span className="text-xs text-neutral-500">
                          Autor:{" "}
                          <strong className="font-medium text-neutral-800">{test.Uzytkownik.Imie || test.Uzytkownik.Email}</strong>
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-neutral-400">Kategorie:</span>
                        {test.KategorieTestu.length > 0 ? (
                          test.KategorieTestu.map(({ Kategoria }) => (
                            <span key={Kategoria.KategoriaId} className="inline-flex items-center rounded-md border border-neutral-200/70 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 shadow-2xs">
                              {Kategoria.KategoriaWartoscTekstowa}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs italic text-neutral-400">Brak przypisanych kategorii</span>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-neutral-200 py-12 text-center text-sm text-neutral-400">
                    Brak testów spełniających wybrane kryteria filtrów.
                  </div>
                )}
              </div>
            </div>
          </div>

          <TestFilter categories={existingCategories} isAdmin={isAdmin} onFilterChange={() => setCurrentPage(1)}/>
        </div>
      </section>
    </FormProvider>
  )
}