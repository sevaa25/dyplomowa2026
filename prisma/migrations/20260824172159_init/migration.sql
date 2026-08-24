-- CreateEnum
CREATE TYPE "Rola" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "Uzytkownik" (
    "Login" TEXT NOT NULL,
    "Haslo" TEXT NOT NULL,
    "UzytkownikNazwa" TEXT NOT NULL,
    "Rola" "Rola" NOT NULL DEFAULT 'USER',
    "Avatar" TEXT,
    "UzytkownikId" SERIAL NOT NULL,

    CONSTRAINT "Uzytkownik_pkey" PRIMARY KEY ("UzytkownikId")
);

-- CreateTable
CREATE TABLE "Test" (
    "Nazwa" TEXT NOT NULL,
    "Opis" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "czyOpublikowany" BOOLEAN NOT NULL DEFAULT false,
    "TestId" SERIAL NOT NULL,
    "UzytkownikId" INTEGER NOT NULL,

    CONSTRAINT "Test_pkey" PRIMARY KEY ("TestId")
);

-- CreateTable
CREATE TABLE "Pytanie" (
    "PytanieWartoscTekstowa" TEXT NOT NULL,
    "PytanieOpis" TEXT,
    "Kolejnosc" INTEGER NOT NULL,
    "PytanieId" SERIAL NOT NULL,
    "TestId" INTEGER NOT NULL,

    CONSTRAINT "Pytanie_pkey" PRIMARY KEY ("PytanieId")
);

-- CreateTable
CREATE TABLE "Odpowiedz" (
    "OdpowiedzWartoscTekstowa" TEXT NOT NULL,
    "OdpowiedzId" SERIAL NOT NULL,
    "PytanieId" INTEGER NOT NULL,

    CONSTRAINT "Odpowiedz_pkey" PRIMARY KEY ("OdpowiedzId")
);

-- CreateTable
CREATE TABLE "OdpowiedzUzytkownika" (
    "OdpowiedzUzytkownikaId" SERIAL NOT NULL,
    "UczestnictwoId" INTEGER NOT NULL,
    "PytanieId" INTEGER NOT NULL,
    "OdpowiedzId" INTEGER NOT NULL,

    CONSTRAINT "OdpowiedzUzytkownika_pkey" PRIMARY KEY ("OdpowiedzUzytkownikaId")
);

-- CreateTable
CREATE TABLE "Uczestnictwo" (
    "UczestnictwoWartoscTekstowa" TEXT NOT NULL,
    "UczestnictwoId" SERIAL NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "UzytkownikId" INTEGER NOT NULL,
    "TestId" INTEGER NOT NULL,
    "CzyZakonczono" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Uczestnictwo_pkey" PRIMARY KEY ("UczestnictwoId")
);

-- CreateTable
CREATE TABLE "Profil" (
    "ProfilWartoscTekstowa" TEXT NOT NULL,
    "ProfilOpis" TEXT,
    "ProfilAvatar" TEXT,
    "ProfilId" SERIAL NOT NULL,
    "TestId" INTEGER NOT NULL,

    CONSTRAINT "Profil_pkey" PRIMARY KEY ("ProfilId")
);

-- CreateTable
CREATE TABLE "PowiazanieOdpowiedziZProfilem" (
    "PowiazanieOdpowiedziZProfilemId" SERIAL NOT NULL,
    "ProfilId" INTEGER NOT NULL,
    "OdpowiedzId" INTEGER NOT NULL,
    "StopienPowiazaniaId" INTEGER NOT NULL,
    "WartoscStopniaPowiazania" INTEGER NOT NULL,

    CONSTRAINT "PowiazanieOdpowiedziZProfilem_pkey" PRIMARY KEY ("PowiazanieOdpowiedziZProfilemId")
);

-- CreateTable
CREATE TABLE "StopienPowiazania" (
    "StopienPowiazaniaWartoscTekstowa" TEXT NOT NULL,
    "StopienPowiazaniaId" SERIAL NOT NULL,

    CONSTRAINT "StopienPowiazania_pkey" PRIMARY KEY ("StopienPowiazaniaId")
);

-- CreateTable
CREATE TABLE "Komentarz" (
    "KomentarzWartoscTekstowa" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "KomentarzId" SERIAL NOT NULL,
    "UczestnictwoId" INTEGER NOT NULL,
    "KomentarzNadrzednyId" INTEGER,

    CONSTRAINT "Komentarz_pkey" PRIMARY KEY ("KomentarzId")
);

-- CreateTable
CREATE TABLE "Ocena" (
    "OcenaWartoscTekstowa" TEXT NOT NULL,
    "OcenaAvatar" TEXT,
    "OcenaId" SERIAL NOT NULL,
    "UczestnictwoId" INTEGER NOT NULL,

    CONSTRAINT "Ocena_pkey" PRIMARY KEY ("OcenaId")
);

-- CreateTable
CREATE TABLE "Kategoria" (
    "KategoriaWartoscTekstowa" TEXT NOT NULL,
    "KategoriaOpis" TEXT,
    "KategoriaId" SERIAL NOT NULL,

    CONSTRAINT "Kategoria_pkey" PRIMARY KEY ("KategoriaId")
);

-- CreateTable
CREATE TABLE "KategoriaTestu" (
    "KategoriaTestuId" SERIAL NOT NULL,
    "TestId" INTEGER NOT NULL,
    "KategoriaId" INTEGER NOT NULL,

    CONSTRAINT "KategoriaTestu_pkey" PRIMARY KEY ("KategoriaTestuId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Uzytkownik_Login_key" ON "Uzytkownik"("Login");

-- CreateIndex
CREATE UNIQUE INDEX "Uzytkownik_Haslo_key" ON "Uzytkownik"("Haslo");

-- CreateIndex
CREATE UNIQUE INDEX "Uzytkownik_UzytkownikNazwa_key" ON "Uzytkownik"("UzytkownikNazwa");

-- CreateIndex
CREATE UNIQUE INDEX "OdpowiedzUzytkownika_UczestnictwoId_PytanieId_key" ON "OdpowiedzUzytkownika"("UczestnictwoId", "PytanieId");

-- CreateIndex
CREATE UNIQUE INDEX "Uczestnictwo_UczestnictwoWartoscTekstowa_key" ON "Uczestnictwo"("UczestnictwoWartoscTekstowa");

-- CreateIndex
CREATE UNIQUE INDEX "Profil_ProfilWartoscTekstowa_key" ON "Profil"("ProfilWartoscTekstowa");

-- CreateIndex
CREATE UNIQUE INDEX "StopienPowiazania_StopienPowiazaniaWartoscTekstowa_key" ON "StopienPowiazania"("StopienPowiazaniaWartoscTekstowa");

-- CreateIndex
CREATE UNIQUE INDEX "Ocena_UczestnictwoId_key" ON "Ocena"("UczestnictwoId");

-- CreateIndex
CREATE UNIQUE INDEX "Kategoria_KategoriaWartoscTekstowa_key" ON "Kategoria"("KategoriaWartoscTekstowa");

-- CreateIndex
CREATE UNIQUE INDEX "KategoriaTestu_TestId_KategoriaId_key" ON "KategoriaTestu"("TestId", "KategoriaId");

-- AddForeignKey
ALTER TABLE "Test" ADD CONSTRAINT "Test_UzytkownikId_fkey" FOREIGN KEY ("UzytkownikId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pytanie" ADD CONSTRAINT "Pytanie_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Odpowiedz" ADD CONSTRAINT "Odpowiedz_PytanieId_fkey" FOREIGN KEY ("PytanieId") REFERENCES "Pytanie"("PytanieId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OdpowiedzUzytkownika" ADD CONSTRAINT "OdpowiedzUzytkownika_UczestnictwoId_fkey" FOREIGN KEY ("UczestnictwoId") REFERENCES "Uczestnictwo"("UczestnictwoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OdpowiedzUzytkownika" ADD CONSTRAINT "OdpowiedzUzytkownika_PytanieId_fkey" FOREIGN KEY ("PytanieId") REFERENCES "Pytanie"("PytanieId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OdpowiedzUzytkownika" ADD CONSTRAINT "OdpowiedzUzytkownika_OdpowiedzId_fkey" FOREIGN KEY ("OdpowiedzId") REFERENCES "Odpowiedz"("OdpowiedzId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Uczestnictwo" ADD CONSTRAINT "Uczestnictwo_UzytkownikId_fkey" FOREIGN KEY ("UzytkownikId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Uczestnictwo" ADD CONSTRAINT "Uczestnictwo_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Profil" ADD CONSTRAINT "Profil_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" ADD CONSTRAINT "PowiazanieOdpowiedziZProfilem_ProfilId_fkey" FOREIGN KEY ("ProfilId") REFERENCES "Profil"("ProfilId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" ADD CONSTRAINT "PowiazanieOdpowiedziZProfilem_OdpowiedzId_fkey" FOREIGN KEY ("OdpowiedzId") REFERENCES "Odpowiedz"("OdpowiedzId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" ADD CONSTRAINT "PowiazanieOdpowiedziZProfilem_StopienPowiazaniaId_fkey" FOREIGN KEY ("StopienPowiazaniaId") REFERENCES "StopienPowiazania"("StopienPowiazaniaId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Komentarz" ADD CONSTRAINT "Komentarz_UczestnictwoId_fkey" FOREIGN KEY ("UczestnictwoId") REFERENCES "Uczestnictwo"("UczestnictwoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Komentarz" ADD CONSTRAINT "Komentarz_KomentarzNadrzednyId_fkey" FOREIGN KEY ("KomentarzNadrzednyId") REFERENCES "Komentarz"("KomentarzId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ocena" ADD CONSTRAINT "Ocena_UczestnictwoId_fkey" FOREIGN KEY ("UczestnictwoId") REFERENCES "Uczestnictwo"("UczestnictwoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KategoriaTestu" ADD CONSTRAINT "KategoriaTestu_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KategoriaTestu" ADD CONSTRAINT "KategoriaTestu_KategoriaId_fkey" FOREIGN KEY ("KategoriaId") REFERENCES "Kategoria"("KategoriaId") ON DELETE CASCADE ON UPDATE CASCADE;
