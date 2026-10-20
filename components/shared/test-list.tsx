"use client"

import * as React from "react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { CategoryItemDto, TestItemDto } from "@/lib/test-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectTrigger, SelectValue, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

const TESTS_PER_PAGE = 7
const RECENCY_DAYS: Record<string, number> = { "1d": 1, "7d": 7, "30d": 30, "90d": 90 }

interface TestListProps {
  existingTests: TestItemDto[]
  existingCategories: CategoryItemDto[]
  isAdmin?: boolean
  baseHref?: string
}

export default function TestList({
  existingTests,
  existingCategories,
  isAdmin = false,
  baseHref = isAdmin ? "/admin/tests" : "/tests",
}: TestListProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [testRecency, setTestRecency] = useState("")
  const [testStatus, setTestStatus] = useState<string>("")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery.trim().toLowerCase())
    setCurrentPage(1)
  }

  const toggleCategory = (name: string) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    )
    setCurrentPage(1)
  }

  const toggleStatus = (status: string) => {
    setTestStatus(status)
    setCurrentPage(1)
  }

  const toggleRecency = (timerange: string) => {
    setTestRecency(timerange)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setSearchQuery("")
    setAppliedSearch("")
    setSelectedCategories([])
    setTestRecency("")
    setTestStatus("")
    setCurrentPage(1)
  }

  const filteredTests = useMemo(() => {
    const now = new Date().getTime()

    return existingTests.filter((test) => {
      if (!isAdmin && test.Stan !== "OPUBLIKOWANY") return false
      if (isAdmin && testStatus && testStatus !== "ALL" && test.Stan !== testStatus) return false
      if (appliedSearch && !test.Nazwa.toLowerCase().includes(appliedSearch)) return false
      if (
        selectedCategories.length > 0 &&
        !test.KategorieTestu.some(({ Kategoria }) =>
          selectedCategories.includes(Kategoria.KategoriaWartoscTekstowa)
        )
      ) {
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
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Znaleziono: {filteredTests.length} {filteredTests.length === 1 ? "test" : "testów"}
              </span>

              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-medium text-neutral-600">
                  Strona {currentPage} z {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="ghost" size="icon"
                    className="h-7 w-7 rounded-md bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1} aria-label="Poprzednia strona">
                    <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
                  </Button>

                  <Button type="button" variant="ghost" size="icon"
                    className="h-7 w-7 rounded-md bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages} aria-label="Następna strona">
                    <ChevronRight className="h-4 w-4 stroke-[2.5]" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {paginatedTests.length > 0 ? (
                paginatedTests.map((test) => (
                  <article
                    key={test.TestId}
                    className="group flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-md transition-all duration-200 hover:border-cyan-500 hover:bg-cyan-50/60">
                    
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Link href={`${baseHref}/${test.TestId}`}
                          className="text-base font-bold text-blue-600 transition-colors hover:text-blue-800 hover:underline">
                          {test.Nazwa}
                        </Link>

                        <span className="rounded-md border border-neutral-200/80 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-700 shadow-2xs">
                          v{test.Wersja}
                        </span>

                        {isAdmin && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border shadow-2xs ${
                              test.Stan === "OPUBLIKOWANY" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : test.Stan === "BRUDNOPIS" ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-neutral-100 text-neutral-600 border-neutral-200"
                            }`}>
                            {test.Stan}
                          </span>
                        )}
                      </div>

                      <span className="text-xs text-neutral-500">
                        Autor:{" "}
                        <strong className="font-medium text-neutral-800">
                          {test.Uzytkownik.Imie || test.Uzytkownik.Email}
                        </strong>
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-neutral-400">
                        Kategorie:
                      </span>
                      {test.KategorieTestu.length > 0 ? (
                        test.KategorieTestu.map(({ Kategoria }) => (
                          <span
                            key={Kategoria.KategoriaId}
                            className="inline-flex items-center rounded-md border border-neutral-200/70 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 shadow-2xs"
                          >
                            {Kategoria.KategoriaWartoscTekstowa}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-neutral-400">
                          Brak przypisanych kategorii
                        </span>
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

        <div className="flex flex-col gap-4 bg-[#d9eff7] p-5 sm:p-6 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-cyan-900/10 pb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-950">
              Filtry
            </h3>
            <Button type="button"variant="ghost" size="sm"
              onClick={resetFilters}
              className="h-7 text-xs font-semibold text-cyan-900 hover:bg-white/80 hover:text-cyan-950">
              Wyczyść filtry
            </Button>
          </div>

          <form onSubmit={handleSearch} className="flex gap-1.5 rounded-xl border border-cyan-800/10 bg-white p-2.5 shadow-sm">
            <Input type="text" placeholder="Nazwa testu..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 rounded-lg border-neutral-200 bg-white text-xs focus-visible:ring-cyan-500"/>
            <Button type="submit"
              className="h-8 rounded-lg bg-cyan-700 px-2.5 text-white hover:bg-cyan-800"
              aria-label="Szukaj">
              <Search className="h-3.5 w-3.5" />
            </Button>
          </form>

          {isAdmin && (
            <div className="space-y-1.5 rounded-xl border border-cyan-800/10 bg-white p-3 shadow-sm">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                Stan Testu
              </label>
              <Select value={testStatus} onValueChange={(val) => toggleStatus(val ?? "")}>
                <SelectTrigger className="h-8 w-full rounded-lg border-neutral-200 bg-white text-xs focus:ring-cyan-500">
                  <SelectValue placeholder="Wybierz stan testu" />
                </SelectTrigger>
                <SelectContent className="rounded-lg border-neutral-200">
                  <SelectItem value="ALL">Wszystkie stany</SelectItem>
                  <SelectItem value="OPUBLIKOWANY">Opublikowane</SelectItem>
                  <SelectItem value="BRUDNOPIS">Brudnopisy</SelectItem>
                  <SelectItem value="ARCHIWUM">Archiwum</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5 rounded-xl border border-cyan-800/10 bg-white p-3 shadow-sm">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
              Świeżość
            </label>
            <Select value={testRecency} onValueChange={(val) => toggleRecency(val ?? "")}>
              <SelectTrigger className="h-8 w-full rounded-lg border-neutral-200 bg-white text-xs focus:ring-cyan-500">
                <SelectValue placeholder="Wybierz świeżość" />
              </SelectTrigger>
              <SelectContent className="rounded-lg border-neutral-200">
                <SelectItem value="all">Wszystkie (bez limitu)</SelectItem>
                <SelectItem value="1d">Ostatnie 24 godziny</SelectItem>
                <SelectItem value="7d">Ostatni tydzień</SelectItem>
                <SelectItem value="30d">Ostatni miesiąc</SelectItem>
                <SelectItem value="90d">Ostatnie 3 miesiące</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 rounded-xl border border-cyan-800/10 bg-white p-3 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
              Kategorie
            </span>
            <div className="flex max-h-48 flex-col gap-2.5 overflow-y-auto border-t border-neutral-100 pt-2.5">
              {existingCategories.map((cat) => (
                <label
                  key={cat.KategoriaId}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-800 hover:text-neutral-950">
                  <Checkbox
                    checked={selectedCategories.includes(cat.KategoriaWartoscTekstowa)}
                    onCheckedChange={() => toggleCategory(cat.KategoriaWartoscTekstowa)}
                    className="h-4 w-4 rounded border-neutral-300 transition-colors data-[state=checked]:border-cyan-600 data-[state=checked]:bg-cyan-600 data-[state=checked]:text-white focus-visible:ring-cyan-500"
                  />
                  <span className="select-none leading-none">
                    {cat.KategoriaWartoscTekstowa}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}