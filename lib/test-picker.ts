import { StanTestu } from "@prisma/client";
import { Kategoria } from "@prisma/client";

export type TestItemDto = {
  TestId: string
  Nazwa: string
  Opis: string | null
  createdAt: Date | string
  updatedAt: Date | string
  Stan: StanTestu
  Wersja: number
  Uzytkownik: {
    Imie: string | null
    Email: string
  }
  KategorieTestu: {
    Kategoria: {
      KategoriaId: string
      KategoriaWartoscTekstowa: string
    }
  }[]
}


export type CategoryItemDto = Pick<Kategoria, "KategoriaId" | "KategoriaWartoscTekstowa">