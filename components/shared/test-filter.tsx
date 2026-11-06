"use client"

import * as React from "react"
import { useFormContext, useWatch } from "react-hook-form"
import { CategoryItemDto } from "@/lib/test-picker"
import { TestFiltersFormValues } from "./test-list"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectTrigger, SelectValue, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Search } from "lucide-react"

interface TestFilterProps {
  categories: CategoryItemDto[]
  isAdmin?: boolean
  onFilterChange: () => void
}

export function TestFilter({ categories, isAdmin, onFilterChange }: TestFilterProps) {
  const { register, setValue, reset, getValues } = useFormContext<TestFiltersFormValues>()
  const testStatus = useWatch({name: "testStatus"})
  const testRecency = useWatch({name: "testRecency"})
  const selectedCategories = useWatch({name: "selectedCategories"})

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const query = getValues("searchQuery") || ""
    setValue("appliedSearch", query.trim().toLowerCase())
    onFilterChange()
  }

  const handleReset = () => {
    reset({ searchQuery: "", appliedSearch: "", selectedCategories: [], testRecency: "", testStatus: ""})
    onFilterChange()
  }

  return (
    <div className="flex flex-col gap-4 bg-[#d9eff7] p-5 sm:p-6 lg:col-span-3">
      <div className="flex items-center justify-between border-b border-cyan-900/10 pb-2">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-950">Filtry</h3>
        <Button type="button" variant="ghost" size="sm" onClick={handleReset}
          className="h-7 text-xs font-semibold text-cyan-900 hover:bg-white/80 hover:text-cyan-950">
          Wyczyść filtry
        </Button>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex gap-1.5 rounded-xl border border-cyan-800/10 bg-white p-2.5 shadow-sm">
        <Input type="text" placeholder="Nazwa testu..." {...register("searchQuery")}
          className="h-8 rounded-lg border-neutral-200 bg-white text-xs focus-visible:ring-cyan-500"/>
        <Button type="submit" className="h-8 rounded-lg bg-cyan-700 px-2.5 text-white hover:bg-cyan-800" aria-label="Szukaj">
          <Search className="h-3.5 w-3.5" />
        </Button>
      </form>

      {isAdmin && (
        <div className="space-y-1.5 rounded-xl border border-cyan-800/10 bg-white p-3 shadow-sm">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">Stan Testu</label>
          <Select value={testStatus} onValueChange={(val) => {
              setValue("testStatus", val ?? "")
              onFilterChange()
            }}>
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
        <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">Świeżość</label>
        <Select value={testRecency} onValueChange={(val) => {
            setValue("testRecency", val ?? "")
            onFilterChange()
          }}>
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
        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">Kategorie</span>

        <div className="flex max-h-48 flex-col gap-2.5 overflow-y-auto border-t border-neutral-100 pt-2.5">
          {categories.map((cat) => {
            const categoryName = cat.KategoriaWartoscTekstowa
            const isChecked = selectedCategories.includes(categoryName)

            return (
              <label key={cat.KategoriaId} className="flex cursor-pointer items-center gap-2.5 text-xs text-neutral-800 hover:text-neutral-950">
                <Checkbox checked={isChecked} onCheckedChange={(checked) => {
                    const next = checked ? [...selectedCategories, categoryName] : selectedCategories.filter((c: string) => c !== categoryName)
                    setValue("selectedCategories", next)
                    onFilterChange()
                  }}
                  className="h-4 w-4 rounded border-neutral-300 transition-colors data-[state=checked]:border-cyan-600 data-[state=checked]:bg-cyan-600 data-[state=checked]:text-white focus-visible:ring-cyan-500"/>
                <span className="select-none leading-none">{categoryName}</span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )
}