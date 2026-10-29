"use client";

import { useRef } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Check, Layers, Plus, Trash2, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { CategoryDto, TestDto } from "@/lib/validations/test";
import { categories as basicCategories } from "@/data/tests-data";
import { cn } from "@/lib/utils";

export default function TestMetadata() {
  const {
    register,
    control,
    formState: { errors },
    setValue,
    getValues,
  } = useFormContext<TestDto>();
  const selectedCategories = useWatch({ control, name: "categories", defaultValue: [] }) ?? [];
  const { fields: profileFields, append: appendProfile, remove: removeProfile } = useFieldArray({
    control,
    name: "profiles",
  });
  const previousProfileNames = useRef<Record<string, string>>({});

  const toggleCategory = (clickedCategory: CategoryDto) => {
    const doesExist = selectedCategories.some((c: CategoryDto) => c.name === clickedCategory.name);
    if (doesExist) {
      if (selectedCategories.length === 1) {
        toast.add({ type: "error", description: "Test musi mieć przynajmniej jedną kategorię" });
        return;
      }
      setValue(
        "categories",
        selectedCategories.filter((c: CategoryDto) => c.name !== clickedCategory.name),
        { shouldDirty: true, shouldValidate: true }
      );
    } else {
      setValue("categories", [...selectedCategories, clickedCategory], {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const cascadeProfileRename = (oldName?: string, newName?: string) => {
    if (!oldName || !newName || oldName.toLowerCase() === newName.toLowerCase()) return;

    const currentQuestions = getValues("questions") ?? [];
    let updatedCount = 0;

    const updatedQuestions = currentQuestions.map((q) => ({
      ...q,
      answers: q.answers.map((a) => ({
        ...a,
        profiles: a.profiles.map((link) => {
          if (link.profile.trim().toLowerCase() === oldName.toLowerCase()) {
            updatedCount++;
            return { ...link, profile: newName };
          }
          return link;
        }),
      })),
    }));

    if (updatedCount > 0) {
      setValue("questions", updatedQuestions, { shouldDirty: true });
      toast.add({
        type: "info",
        description: `Zaktualizowano nazwę profilu "${newName}" w ${updatedCount} powiązaniach.`,
      });
    }
  };

  const handleRemoveProfile = (index: number) => {
    if (profileFields.length <= 1) {
      toast.add({ type: "error", description: "Test musi mieć przynajmniej jeden profil" });
      return;
    }

    const targetField = profileFields[index];
    const profileName = getValues(`profiles.${index}.name`)?.trim().toLowerCase();

    if(profileName){
      const questions = getValues("questions") ?? [];
      const isUsed = questions.some((q) => q.answers.some((a) => a.profiles.some((p) => p.profile.trim().toLowerCase() === profileName)));

      if (isUsed) {
        toast.add({type: "error", description: "Profil jest przypisany do pytań w teście. Usunięcie nie jest możliwe.",});
      return;
      }
    }
    
    delete previousProfileNames.current[targetField.id];
    removeProfile(index);
  };

  return (
    <div className="space-y-10">
      {/* 1. SEKCJA GŁÓWNA - WYŚRODKOWANA */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-xl font-bold uppercase tracking-wider text-foreground">
            KONFIGURACJA TESTU
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Podaj nazwę testu wraz z opcjonalnym opisem. Wyznacz profile i kategorie obejmowane testem.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="test-name">Nazwa testu:</Label>
            <Input id="test-name" placeholder="np. CRT-3" {...register("name")} />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="test-desc">Opis testu</Label>
            <Textarea
              id="test-desc"
              placeholder="Wpisz opis testu (nieobowiązkowo)..."
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs font-medium text-destructive">{errors.description.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* 2. SEKCJA KATEGORII Z MOCNYM AKCENTEM KOLORYSTYCZNYM */}
      <div className="border-t border-border pt-8 space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <h3 className="text-base font-semibold text-foreground">Kategorie testu</h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Zaznacz wszystkie obszary powiązane z tym testem.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {basicCategories.map((cat) => {
            const isSelected = selectedCategories.some((c: CategoryDto) => c.name === cat.name);
            const inputId = `cat-${cat.name}`;

            return (
              <label
                key={cat.name}
                htmlFor={inputId}
                className={cn(
                  "relative flex cursor-pointer items-center justify-between rounded-lg border-2 p-3.5 transition-all duration-150 select-none",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20 shadow-sm font-semibold"
                    : "border-border/60 bg-muted/20 text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground"
                )}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  className="sr-only"
                  checked={isSelected}
                  onChange={() => toggleCategory(cat)}
                />
                <span className="text-sm">{cat.name}</span>
                <div
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border transition-all",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/30 bg-transparent"
                  )}
                >
                  {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </div>
              </label>
            );
          })}
        </div>
        {errors.categories && (
          <p className="text-xs font-medium text-destructive">{errors.categories.message}</p>
        )}
      </div>

      {/* 3. SEKCJA PROFILI */}
      <div className="border-t border-border pt-8 space-y-4">
        <div className="flex flex-row items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h3 className="text-base font-semibold text-foreground">Badane profile psychologiczne</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Wpisz profile/cechy, do których będą przypisywane punkty za odpowiedzi.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => appendProfile({ name: "", description: "" })}>
            <Plus className="mr-1.5 h-4 w-4" />
            Dodaj profil
          </Button>
        </div>

        <div className="space-y-3">
          {profileFields.map((field, index) => {
            const nameId = `profile-name-${field.id}`;
            const descId = `profile-desc-${field.id}`;
            const nameRegister = register(`profiles.${index}.name`);

            return (
              <div
                key={field.id}
                className="grid gap-3 rounded-lg border border-border bg-muted/20 p-4 sm:grid-cols-12 items-start"
              >
                <div className="space-y-1.5 sm:col-span-4">
                  <Label htmlFor={nameId} className="text-xs">Nazwa profilu #{index + 1}</Label>
                  <Input
                    id={nameId}
                    placeholder="np. Refleksyjność poznawcza"
                    {...nameRegister}
                    onFocus={(e) => {
                      previousProfileNames.current[field.id] = e.target.value.trim();
                    }}
                    onBlur={(e) => {
                      nameRegister.onBlur(e);
                      const oldName = previousProfileNames.current[field.id];
                      const newName = e.target.value.trim();

                      cascadeProfileRename(oldName, newName);
                      previousProfileNames.current[field.id] = newName;
                    }}
                  />
                  {errors.profiles?.[index]?.name && (
                    <p className="text-xs font-medium text-destructive">
                      {errors.profiles[index]?.name?.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-7">
                  <Label htmlFor={descId} className="text-xs">Opis profilu</Label>
                  <Input
                    id={descId}
                    placeholder="Krótki opis interpretacji tego wymiaru..."
                    {...register(`profiles.${index}.description`)}
                  />
                </div>

                <div className="flex items-center justify-end sm:col-span-1 pt-6">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    onClick={() => handleRemoveProfile(index)}
                    title="Usuń profil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
        {errors.profiles?.root && (
          <p className="text-xs font-medium text-destructive">{errors.profiles.root.message}</p>
        )}
      </div>
    </div>
  );
}