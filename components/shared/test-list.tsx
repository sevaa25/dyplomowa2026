"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm, FormProvider } from "react-hook-form"
import { CategoryItemDto, TestItemDto } from "@/lib/test-picker"
import { Button } from "@/components/ui/button"
import { ChartNoAxesCombined, ChevronLeft, ChevronRight, Edit, MessageCircle, Play, Trash2 } from "lucide-react"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog"
import { TestFilter } from "@/components/shared/test-filter"
import { removeTest } from "@/actions/test"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { checkIfTestTaken } from "@/actions/submission"
import { useTestTakingActions } from "@/stores/useTestTakingStore"
import RetakeTestModal from "@/components/shared/retake-test-modal"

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
  existingCategories?: CategoryItemDto[]
  isAdmin?: boolean
  isMonitoring?: boolean
  baseHref?: string
}

export default function TestList({ existingTests, existingCategories = [], isAdmin = false, isMonitoring = false, baseHref }: TestListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page") || 1);
  const appliedSearch = searchParams.get("search") || searchParams.get("q") || "";
  const selectedCategories = useMemo(() => {
    return searchParams.getAll("category").length > 0 ? searchParams.getAll("category") : (searchParams.get("category") ? [searchParams.get("category")!] : searchParams.getAll("cat"))
  }, [searchParams]);
  const testRecency = searchParams.get("recency") || searchParams.get("time") || "";
  const testStatus = searchParams.get("status") || "";
  const showAdminMeta = isAdmin || isMonitoring;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [deletedTestId, setDeletedTestId] = useState("");
  const [retakeTestId, setRetakeTestId] = useState<string | null>(null);
  const [checkingTestId, setCheckingTestId] = useState<string | null>(null);
  const { clearSession } = useTestTakingActions();
  const methods = useForm<TestFiltersFormValues>({ defaultValues: { searchQuery: appliedSearch, appliedSearch, selectedCategories, testRecency, testStatus }})

  useEffect(() => {
    methods.reset({ searchQuery: appliedSearch, appliedSearch, selectedCategories, testRecency, testStatus });
  }, [appliedSearch, methods, selectedCategories, testRecency, testStatus]);

  const handlePlayClick = async (testId: string) => {
    setCheckingTestId(testId);
    const hasTaken = await checkIfTestTaken(testId);
    setCheckingTestId(null);

    if (hasTaken) {
      setRetakeTestId(testId);
      return;
    }

    clearSession();
    router.push(`/tests/${testId}`);
  };
  
  const updateFilters = (updates: Record<string, string | string[] | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("cat");
    params.delete("q");
    params.delete("time");

    Object.entries(updates).forEach(([key, value]) => {
      params.delete(key);
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v));
      } else if (value && value !== "ALL" && value !== "all") {
        params.set(key, value);
      }
    });
    if (!("page" in updates)) {
      params.delete("page");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleFilterChange = () => {
    const values = methods.getValues();
    updateFilters({ search: values.appliedSearch || null, category: values.selectedCategories.length > 0 ? values.selectedCategories : null,
      recency: values.testRecency || null, status: values.testStatus || null });
  };

  const handlePageChange = (newPage: number) => updateFilters({ page: newPage <= 1 ? null : String(newPage) });
  const filteredTests = useMemo(() => {
    const now = new Date().getTime()

    return existingTests.filter((test) => {
      if (!showAdminMeta && test.Stan !== "OPUBLIKOWANY") return false
      if (isMonitoring) return true
      if (isAdmin && testStatus && testStatus !== "ALL" && test.Stan !== testStatus) return false
      if (appliedSearch && !test.Nazwa.toLowerCase().includes(appliedSearch)) return false
      if (selectedCategories.length > 0 && !test.KategorieTestu.some(({ Kategoria }) =>
        selectedCategories.includes(Kategoria.KategoriaWartoscTekstowa))) {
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
  }, [existingTests, showAdminMeta, isMonitoring, isAdmin, testStatus, testRecency, appliedSearch, selectedCategories])

  const totalPages = Math.max(1, Math.ceil(filteredTests.length / TESTS_PER_PAGE))
  const paginatedTests = useMemo(() => {
    const start = (currentPage - 1) * TESTS_PER_PAGE
    return filteredTests.slice(start, start + TESTS_PER_PAGE)
  }, [filteredTests, currentPage])

  const handleOpenDialog = (id: string) => {
    setIsModalOpen(true);
    setDeletedTestId(id);
  }
  const handleTestRemoval = async () => {
    setIsLoading(true);
    await removeTest(deletedTestId);
    setIsLoading(false);
    setIsModalOpen(false);
  }

  return (
    <FormProvider {...methods}>
      <section className="flex flex-1 flex-col items-center justify-start px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mb-4 w-full max-w-screen-2xl text-center">
          <h1 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
            {isMonitoring ? "Monitoring Testów" : isAdmin ? "Panel Zarządzania Testami" : "Dostępne Testy Psychologiczne"}
          </h1>
          <p className="mt-0.5 text-xs text-neutral-500">
            {isMonitoring ? "Wybierz test, aby zobaczyć powiązane z nim statystyki." : "Przeglądaj bazę testów, filtruj w dowolny sposób lub wyszukaj konkretny test."}
          </p>
        </div>

        <div className="grid w-full max-w-screen-2xl grid-cols-1 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white text-black shadow-xl lg:grid-cols-12">
          <div className={`flex flex-col justify-between p-5 sm:p-7 ${isMonitoring ? "lg:col-span-12" : "border-b border-neutral-200/80 lg:col-span-9 lg:border-b-0 lg:border-r"}`}>
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono font-medium text-neutral-600">Strona {currentPage} z {totalPages}</span>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon"
                      className="h-7 w-7 rounded-md bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                      onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Poprzednia strona">
                      <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
                    </Button>

                    <Button type="button" variant="ghost" size="icon"
                      className="h-7 w-7 rounded-md bg-cyan-600 text-white transition-colors hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                      onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Następna strona">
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
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-base font-bold text-blue-600 transition-colors hover:text-blue-800">{test.Nazwa}</h2>
                          <span className="rounded-md border border-neutral-200/80 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-neutral-700 shadow-2xs">
                            v{test.Wersja}
                          </span>

                          {showAdminMeta && (
                            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-2xs ${
                              test.Stan === "OPUBLIKOWANY" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                              {test.Stan}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs text-neutral-500">
                            Autor:{" "}
                            <strong className="font-medium text-neutral-800">{test.Uzytkownik.Imie || test.Uzytkownik.Email}</strong>
                          </span>

                          {isMonitoring ? (
                            <Link href={`${baseHref ?? "/admin/monitoring"}/${test.TestId}`}>
                              <Button type="button" variant="ghost" size="icon"
                                className="h-8 w-8 text-yellow-600 transition-all hover:scale-[1.15] hover:bg-white hover:text-yellow-500" title="Statystyki">
                                <ChartNoAxesCombined className="h-4 w-4" />
                              </Button>
                            </Link>
                          ) : (
                            <>
                              {!isAdmin && (
                                <Button type="button" variant="ghost" size="icon" disabled={checkingTestId === test.TestId} onClick={() => handlePlayClick(test.TestId)}
                                  className="h-8 w-8 text-green-600 transition-all hover:scale-[1.15] hover:bg-white hover:text-green-500 disabled:opacity-50"
                                  title="Uruchom Test">
                                  <Play className="h-4 w-4" />
                                </Button>
                              )}

                              <Link href={`/tests/${test.TestId}/forum`}>
                                <Button type="button" variant="ghost" size="icon"
                                  className="h-8 w-8 text-blue-600 transition-all hover:scale-[1.15] hover:bg-white hover:text-blue-500" title="Forum">
                                  <MessageCircle className="h-4 w-4" />
                                </Button>
                              </Link>

                              {isAdmin && (
                                <div className="flex items-center gap-1">
                                  <Link href={`/admin/tests/edit/${test.TestId}`}>
                                    <Button type="button" variant="ghost" size="icon"
                                      className="h-8 w-8 text-purple-600 transition-all hover:scale-110 hover:bg-white hover:text-purple-500" title="Edytuj test">
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                  </Link>

                                  <Button type="button" variant="ghost" size="icon" onClick={() => handleOpenDialog(test.TestId)}
                                    className="h-8 w-8 text-destructive transition-all hover:scale-110 hover:bg-white" title="Usuń test">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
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
                    {isMonitoring ? "Brak testów do monitorowania." : "Brak testów spełniających wybrane kryteria filtrów."}
                  </div>
                )}
              </div>
            </div>
          </div>

          {!isMonitoring && (
            <TestFilter categories={existingCategories} isAdmin={isAdmin} onFilterChange={handleFilterChange} />
          )}

          {!isMonitoring && isAdmin && (
            <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <AlertDialogContent className="!max-w-2xl w-[92vw] sm:w-[640px] rounded-2xl border-2 border-border/80 bg-card p-6 shadow-2xl sm:p-8">
                <AlertDialogHeader className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div>
                      <AlertDialogTitle className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">Potwierdzenie usunięcia</AlertDialogTitle>
                      <p className="text-xs text-muted-foreground">Czy na pewno chcesz usunąć?</p>
                    </div>
                  </div>
                </AlertDialogHeader>

                <AlertDialogFooter className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border/60 pt-6">
                  <AlertDialogCancel variant="ghost" className="h-10 hover:bg-primary/20 transition-colors border-muted/50"
                    disabled={isLoading}>
                    Anuluj
                  </AlertDialogCancel>

                  <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <Button type="button" variant="destructive" className="h-10 bg-destructive/10 hover:bg-destructive/20 transition-colors border-destructive/50"
                      onClick={handleTestRemoval} disabled={isLoading}>
                      <Trash2 className="h-4 w-4" />
                      Usuń
                    </Button>
                  </div>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <RetakeTestModal testId={retakeTestId} onClose={() => setRetakeTestId(null)} />
        </div>
      </section>
    </FormProvider>
  )
}