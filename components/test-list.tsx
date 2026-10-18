"use client"

import * as React from "react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { CategoryItemDto, TestItemDto } from "@/lib/test-picker"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Select, SelectContent, SelectTrigger, SelectValue, SelectItem } from "./ui/select"
import { Checkbox } from "./ui/checkbox"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

const TESTS_PER_PAGE = 7
const RECENCY_DAYS: Record<string, number> = { "1d": 1, "7d": 7, "30d": 30, "90d": 90 }

interface TestListProps {
  existingTests: TestItemDto[]
  existingCategories: CategoryItemDto[]
  isAdmin?: boolean
  baseHref?: string
}

export default function TestList({existingTests, existingCategories, isAdmin = false, baseHref = isAdmin ? "/admin/tests" : "/tests"}: TestListProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [testRecency, setTestRecency] = useState("all")
  const [testStatus, setTestStatus] = useState<string>(isAdmin ? "ALL" : "OPUBLIKOWANY")

  const handleSearch = (e: React.SubmitEvent) => {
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
    setTestStatus(status);
    setCurrentPage(1);
  }

  const toggleRecency = (timerange: string) => {
    setTestRecency(timerange);
    setCurrentPage(1);
  }

  const resetFilters = () => {
    setSearchQuery("")
    setAppliedSearch("")
    setSelectedCategories([])
    setTestRecency("all")
    setTestStatus(isAdmin ? "ALL" : "OPUBLIKOWANY")
    setCurrentPage(1)
  }

  const filteredTests = useMemo(() => {
    const now = new Date().getTime();

    return existingTests.filter((test) => {

      if (!isAdmin && test.Stan !== "OPUBLIKOWANY") return false
      if (isAdmin && testStatus !== "ALL" && test.Stan !== testStatus) return false
      if (appliedSearch && !test.Nazwa.toLowerCase().includes(appliedSearch)) return false;
      if (selectedCategories.length > 0 &&
            !test.KategorieTestu.some(({ Kategoria }) => selectedCategories.includes(Kategoria.KategoriaWartoscTekstowa)) ) {
        return false
      }

      if (testRecency !== "all") {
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
    <section className="flex flex-1 flex-col items-center justify-start px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 w-full max-w-7xl text-center">
        <h1 className="text-xl font-extrabold tracking-tight text-neutral-950 sm:text-2xl">
          {isAdmin ? "Panel Zarządzania Testami" : "Dostępne Testy Psychologiczne"}
        </h1>
      </div>

      <div className="grid w-full max-w-7xl grid-cols-1 border-2 border-black bg-white text-black shadow-xl lg:grid-cols-10">        
        <div className="flex flex-col justify-between border-b-2 border-black p-5 sm:p-7 lg:col-span-7 lg:border-b-0 lg:border-r-2">
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-black/15 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                Znaleziono: {filteredTests.length} {filteredTests.length === 1 ? "test" : "testów"}
              </span>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium text-neutral-700">
                  Strona {currentPage} z {totalPages}
                </span>
                <div className="inline-flex border border-black bg-white">
                  <Button type="button" variant="ghost" size="icon"
                    className="h-7 w-7 rounded-none hover:bg-neutral-100 disabled:opacity-40"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}>
                        <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <div className="w-[1px] bg-black" />

                  <Button type="button" variant="ghost" size="icon"
                    className="h-7 w-7 rounded-none hover:bg-neutral-100 disabled:opacity-40"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}>
                        <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {paginatedTests.length > 0 ? (
                paginatedTests.map((test) => (
                  <article
                    key={test.TestId}
                    className="group flex flex-col justify-between border border-neutral-300 bg-white p-3.5 transition-colors hover:border-black hover:bg-neutral-50/70">

                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Link href={`${baseHref}/${test.TestId}`}
                          className="text-base font-bold text-blue-600 transition-colors hover:text-blue-800 hover:underline">
                          {test.Nazwa}
                        </Link>

                        <span className="border border-black/30 bg-neutral-100 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-800">
                          v{test.Wersja}
                        </span>
                        {isAdmin && (
                            <span className="border border-black/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                {test.Stan}
                            </span>
                        )}
                      </div>

                      <span className="text-xs text-neutral-600">
                        Autor:{" "}
                        <strong className="font-medium text-neutral-900">
                          {test.Uzytkownik.Imie || test.Uzytkownik.Email}
                        </strong>
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-neutral-500">
                        Kategorie:
                      </span>
                      {test.KategorieTestu.length > 0 ? (
                        test.KategorieTestu.map(({ Kategoria }) => (
                          <span
                            key={Kategoria.KategoriaId}
                            className="inline-flex items-center border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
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
                <div className="border border-dashed border-neutral-300 py-12 text-center text-sm text-neutral-500">
                  Brak testów spełniających wybrane kryteria filtrów.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 text-right">
            <span className="text-[11px] text-neutral-400">
              Wyświetlanie maksymalnie 7 testów na stronę
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 bg-neutral-50/50 p-5 sm:p-7 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-black pb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-black">
              Filtry
            </h3>
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}
              className="h-7 rounded-none text-xs font-medium text-neutral-600 hover:bg-neutral-200/50 hover:text-black">
                Wyczyść filtry
            </Button>
          </div>

          <form onSubmit={handleSearch} className="flex gap-1.5">
            <Input type="text" placeholder="Nazwa testu..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 rounded-none border-black bg-white text-sm focus-visible:ring-black"/>
            <Button type="submit"
              className="h-9 rounded-none border border-black bg-black px-3 text-white hover:bg-neutral-800">
                <Search className="h-4 w-4" />
            </Button>
          </form>

          {isAdmin && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                Stan Testu
              </label>
              <Select value={testStatus}
                onValueChange={(val) => toggleStatus(val ?? "")}>
                <SelectTrigger className="h-9 w-full rounded-none border-black bg-white text-xs">
                  <SelectValue placeholder="Wybierz status" />
                </SelectTrigger>
                <SelectContent className="rounded-none border-black">
                  <SelectItem value="ALL">Wszystkie stany</SelectItem>
                  <SelectItem value="OPUBLIKOWANY">Opublikowane</SelectItem>
                  <SelectItem value="BRUDNOPIS">Brudnopisy</SelectItem>
                  <SelectItem value="ARCHIWUM">Archiwum</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-700">
              Świeżość
            </label>
            <Select value={testRecency}
              onValueChange={(val) => toggleRecency(val ?? "")}>
              <SelectTrigger className="h-9 w-full rounded-none border-black bg-white text-xs">
                <SelectValue placeholder="Aktualność testu" />
              </SelectTrigger>
              <SelectContent className="rounded-none border-black">
                <SelectItem value="all">Wszystkie (bez limitu)</SelectItem>
                <SelectItem value="1d">Ostatnie 24 godziny</SelectItem>
                <SelectItem value="7d">Ostatni tydzień</SelectItem>
                <SelectItem value="30d">Ostatni miesiąc</SelectItem>
                <SelectItem value="90d">Ostatnie 3 miesiące</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
              Kategorie
            </span>
            <div className="flex max-h-48 flex-col gap-2.5 overflow-y-auto border border-black/20 bg-white p-3">
              {existingCategories.map((cat) => (
                <label
                  key={cat.KategoriaId}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-800 hover:text-black">
                  <Checkbox
                    checked={selectedCategories.includes(cat.KategoriaWartoscTekstowa)}
                    onCheckedChange={() => toggleCategory(cat.KategoriaWartoscTekstowa)}
                    className="rounded-none border-black data-[state=checked]:bg-black data-[state=checked]:text-white"/>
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