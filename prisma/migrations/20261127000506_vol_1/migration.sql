/*
  Warnings:

  - The primary key for the `Kategoria` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `KategoriaTestu` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Komentarz` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Ocena` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `OcenaAvatar` on the `Ocena` table. All the data in the column will be lost.
  - The primary key for the `Odpowiedz` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `OdpowiedzUzytkownika` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `PowiazanieOdpowiedziZProfilem` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `StopienPowiazaniaId` on the `PowiazanieOdpowiedziZProfilem` table. All the data in the column will be lost.
  - The primary key for the `Profil` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Pytanie` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Test` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `czyOpublikowany` on the `Test` table. All the data in the column will be lost.
  - The primary key for the `Uczestnictwo` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `UczestnictwoWartoscTekstowa` on the `Uczestnictwo` table. All the data in the column will be lost.
  - You are about to drop the `Account` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `StopienPowiazania` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[ProfilId,OdpowiedzId]` on the table `PowiazanieOdpowiedziZProfilem` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[TestId,ProfilWartoscTekstowa]` on the table `Profil` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `UzytkownikId` to the `Komentarz` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "StanTestu" AS ENUM ('BRUDNOPIS', 'OPUBLIKOWANY', 'ARCHIWUM');

-- DropForeignKey
ALTER TABLE "Account" DROP CONSTRAINT "Account_userId_fkey";

-- DropForeignKey
ALTER TABLE "KategoriaTestu" DROP CONSTRAINT "KategoriaTestu_KategoriaId_fkey";

-- DropForeignKey
ALTER TABLE "KategoriaTestu" DROP CONSTRAINT "KategoriaTestu_TestId_fkey";

-- DropForeignKey
ALTER TABLE "Komentarz" DROP CONSTRAINT "Komentarz_KomentarzNadrzednyId_fkey";

-- DropForeignKey
ALTER TABLE "Komentarz" DROP CONSTRAINT "Komentarz_UczestnictwoId_fkey";

-- DropForeignKey
ALTER TABLE "Ocena" DROP CONSTRAINT "Ocena_UczestnictwoId_fkey";

-- DropForeignKey
ALTER TABLE "Odpowiedz" DROP CONSTRAINT "Odpowiedz_PytanieId_fkey";

-- DropForeignKey
ALTER TABLE "OdpowiedzUzytkownika" DROP CONSTRAINT "OdpowiedzUzytkownika_OdpowiedzId_fkey";

-- DropForeignKey
ALTER TABLE "OdpowiedzUzytkownika" DROP CONSTRAINT "OdpowiedzUzytkownika_PytanieId_fkey";

-- DropForeignKey
ALTER TABLE "OdpowiedzUzytkownika" DROP CONSTRAINT "OdpowiedzUzytkownika_UczestnictwoId_fkey";

-- DropForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" DROP CONSTRAINT "PowiazanieOdpowiedziZProfilem_OdpowiedzId_fkey";

-- DropForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" DROP CONSTRAINT "PowiazanieOdpowiedziZProfilem_ProfilId_fkey";

-- DropForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" DROP CONSTRAINT "PowiazanieOdpowiedziZProfilem_StopienPowiazaniaId_fkey";

-- DropForeignKey
ALTER TABLE "Profil" DROP CONSTRAINT "Profil_TestId_fkey";

-- DropForeignKey
ALTER TABLE "Pytanie" DROP CONSTRAINT "Pytanie_TestId_fkey";

-- DropForeignKey
ALTER TABLE "Uczestnictwo" DROP CONSTRAINT "Uczestnictwo_TestId_fkey";

-- DropIndex
DROP INDEX "Profil_ProfilWartoscTekstowa_key";

-- DropIndex
DROP INDEX "Uczestnictwo_UczestnictwoWartoscTekstowa_key";

-- AlterTable
ALTER TABLE "Kategoria" DROP CONSTRAINT "Kategoria_pkey",
ALTER COLUMN "KategoriaId" DROP DEFAULT,
ALTER COLUMN "KategoriaId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Kategoria_pkey" PRIMARY KEY ("KategoriaId");
DROP SEQUENCE "Kategoria_KategoriaId_seq";

-- AlterTable
ALTER TABLE "KategoriaTestu" DROP CONSTRAINT "KategoriaTestu_pkey",
ALTER COLUMN "KategoriaTestuId" DROP DEFAULT,
ALTER COLUMN "KategoriaTestuId" SET DATA TYPE TEXT,
ALTER COLUMN "TestId" SET DATA TYPE TEXT,
ALTER COLUMN "KategoriaId" SET DATA TYPE TEXT,
ADD CONSTRAINT "KategoriaTestu_pkey" PRIMARY KEY ("KategoriaTestuId");
DROP SEQUENCE "KategoriaTestu_KategoriaTestuId_seq";

-- AlterTable
ALTER TABLE "Komentarz" DROP CONSTRAINT "Komentarz_pkey",
ADD COLUMN     "UzytkownikId" TEXT NOT NULL,
ALTER COLUMN "KomentarzId" DROP DEFAULT,
ALTER COLUMN "KomentarzId" SET DATA TYPE TEXT,
ALTER COLUMN "UczestnictwoId" SET DATA TYPE TEXT,
ALTER COLUMN "KomentarzNadrzednyId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Komentarz_pkey" PRIMARY KEY ("KomentarzId");
DROP SEQUENCE "Komentarz_KomentarzId_seq";

-- AlterTable
ALTER TABLE "Ocena" DROP CONSTRAINT "Ocena_pkey",
DROP COLUMN "OcenaAvatar",
ALTER COLUMN "OcenaId" DROP DEFAULT,
ALTER COLUMN "OcenaId" SET DATA TYPE TEXT,
ALTER COLUMN "UczestnictwoId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Ocena_pkey" PRIMARY KEY ("OcenaId");
DROP SEQUENCE "Ocena_OcenaId_seq";

-- AlterTable
ALTER TABLE "Odpowiedz" DROP CONSTRAINT "Odpowiedz_pkey",
ALTER COLUMN "OdpowiedzId" DROP DEFAULT,
ALTER COLUMN "OdpowiedzId" SET DATA TYPE TEXT,
ALTER COLUMN "PytanieId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Odpowiedz_pkey" PRIMARY KEY ("OdpowiedzId");
DROP SEQUENCE "Odpowiedz_OdpowiedzId_seq";

-- AlterTable
ALTER TABLE "OdpowiedzUzytkownika" DROP CONSTRAINT "OdpowiedzUzytkownika_pkey",
ALTER COLUMN "OdpowiedzUzytkownikaId" DROP DEFAULT,
ALTER COLUMN "OdpowiedzUzytkownikaId" SET DATA TYPE TEXT,
ALTER COLUMN "UczestnictwoId" SET DATA TYPE TEXT,
ALTER COLUMN "PytanieId" SET DATA TYPE TEXT,
ALTER COLUMN "OdpowiedzId" SET DATA TYPE TEXT,
ADD CONSTRAINT "OdpowiedzUzytkownika_pkey" PRIMARY KEY ("OdpowiedzUzytkownikaId");
DROP SEQUENCE "OdpowiedzUzytkownika_OdpowiedzUzytkownikaId_seq";

-- AlterTable
ALTER TABLE "PowiazanieOdpowiedziZProfilem" DROP CONSTRAINT "PowiazanieOdpowiedziZProfilem_pkey",
DROP COLUMN "StopienPowiazaniaId",
ALTER COLUMN "PowiazanieOdpowiedziZProfilemId" DROP DEFAULT,
ALTER COLUMN "PowiazanieOdpowiedziZProfilemId" SET DATA TYPE TEXT,
ALTER COLUMN "ProfilId" SET DATA TYPE TEXT,
ALTER COLUMN "OdpowiedzId" SET DATA TYPE TEXT,
ADD CONSTRAINT "PowiazanieOdpowiedziZProfilem_pkey" PRIMARY KEY ("PowiazanieOdpowiedziZProfilemId");
DROP SEQUENCE "PowiazanieOdpowiedziZProfilem_PowiazanieOdpowiedziZProfilem_seq";

-- AlterTable
ALTER TABLE "Profil" DROP CONSTRAINT "Profil_pkey",
ALTER COLUMN "ProfilId" DROP DEFAULT,
ALTER COLUMN "ProfilId" SET DATA TYPE TEXT,
ALTER COLUMN "TestId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Profil_pkey" PRIMARY KEY ("ProfilId");
DROP SEQUENCE "Profil_ProfilId_seq";

-- AlterTable
ALTER TABLE "Pytanie" DROP CONSTRAINT "Pytanie_pkey",
ALTER COLUMN "PytanieId" DROP DEFAULT,
ALTER COLUMN "PytanieId" SET DATA TYPE TEXT,
ALTER COLUMN "TestId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Pytanie_pkey" PRIMARY KEY ("PytanieId");
DROP SEQUENCE "Pytanie_PytanieId_seq";

-- AlterTable
ALTER TABLE "Test" DROP CONSTRAINT "Test_pkey",
DROP COLUMN "czyOpublikowany",
ADD COLUMN     "Stan" "StanTestu" NOT NULL DEFAULT 'BRUDNOPIS',
ADD COLUMN     "TestNadrzednyId" TEXT,
ADD COLUMN     "Wersja" INTEGER NOT NULL DEFAULT 1,
ALTER COLUMN "TestId" DROP DEFAULT,
ALTER COLUMN "TestId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Test_pkey" PRIMARY KEY ("TestId");
DROP SEQUENCE "Test_TestId_seq";

-- AlterTable
ALTER TABLE "Uczestnictwo" DROP CONSTRAINT "Uczestnictwo_pkey",
DROP COLUMN "UczestnictwoWartoscTekstowa",
ALTER COLUMN "UczestnictwoId" DROP DEFAULT,
ALTER COLUMN "UczestnictwoId" SET DATA TYPE TEXT,
ALTER COLUMN "TestId" SET DATA TYPE TEXT,
ADD CONSTRAINT "Uczestnictwo_pkey" PRIMARY KEY ("UczestnictwoId");
DROP SEQUENCE "Uczestnictwo_UczestnictwoId_seq";

-- DropTable
DROP TABLE "Account";

-- DropTable
DROP TABLE "StopienPowiazania";

-- CreateTable
CREATE TABLE "WynikProfilu" (
    "WynikProfiluId" TEXT NOT NULL,
    "UczestnictwoId" TEXT NOT NULL,
    "ProfilId" TEXT NOT NULL,
    "Punkty" INTEGER NOT NULL,
    "Procent" DOUBLE PRECISION,

    CONSTRAINT "WynikProfilu_pkey" PRIMARY KEY ("WynikProfiluId")
);

-- CreateIndex
CREATE UNIQUE INDEX "WynikProfilu_UczestnictwoId_ProfilId_key" ON "WynikProfilu"("UczestnictwoId", "ProfilId");

-- CreateIndex
CREATE UNIQUE INDEX "PowiazanieOdpowiedziZProfilem_ProfilId_OdpowiedzId_key" ON "PowiazanieOdpowiedziZProfilem"("ProfilId", "OdpowiedzId");

-- CreateIndex
CREATE UNIQUE INDEX "Profil_TestId_ProfilWartoscTekstowa_key" ON "Profil"("TestId", "ProfilWartoscTekstowa");

-- AddForeignKey
ALTER TABLE "Test" ADD CONSTRAINT "Test_TestNadrzednyId_fkey" FOREIGN KEY ("TestNadrzednyId") REFERENCES "Test"("TestId") ON DELETE SET NULL ON UPDATE CASCADE;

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
ALTER TABLE "Uczestnictwo" ADD CONSTRAINT "Uczestnictwo_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Profil" ADD CONSTRAINT "Profil_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" ADD CONSTRAINT "PowiazanieOdpowiedziZProfilem_ProfilId_fkey" FOREIGN KEY ("ProfilId") REFERENCES "Profil"("ProfilId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PowiazanieOdpowiedziZProfilem" ADD CONSTRAINT "PowiazanieOdpowiedziZProfilem_OdpowiedzId_fkey" FOREIGN KEY ("OdpowiedzId") REFERENCES "Odpowiedz"("OdpowiedzId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Komentarz" ADD CONSTRAINT "Komentarz_UczestnictwoId_fkey" FOREIGN KEY ("UczestnictwoId") REFERENCES "Uczestnictwo"("UczestnictwoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Komentarz" ADD CONSTRAINT "Komentarz_KomentarzNadrzednyId_fkey" FOREIGN KEY ("KomentarzNadrzednyId") REFERENCES "Komentarz"("KomentarzId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Komentarz" ADD CONSTRAINT "Komentarz_UzytkownikId_fkey" FOREIGN KEY ("UzytkownikId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ocena" ADD CONSTRAINT "Ocena_UczestnictwoId_fkey" FOREIGN KEY ("UczestnictwoId") REFERENCES "Uczestnictwo"("UczestnictwoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KategoriaTestu" ADD CONSTRAINT "KategoriaTestu_TestId_fkey" FOREIGN KEY ("TestId") REFERENCES "Test"("TestId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KategoriaTestu" ADD CONSTRAINT "KategoriaTestu_KategoriaId_fkey" FOREIGN KEY ("KategoriaId") REFERENCES "Kategoria"("KategoriaId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WynikProfilu" ADD CONSTRAINT "WynikProfilu_UczestnictwoId_fkey" FOREIGN KEY ("UczestnictwoId") REFERENCES "Uczestnictwo"("UczestnictwoId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WynikProfilu" ADD CONSTRAINT "WynikProfilu_ProfilId_fkey" FOREIGN KEY ("ProfilId") REFERENCES "Profil"("ProfilId") ON DELETE CASCADE ON UPDATE CASCADE;
