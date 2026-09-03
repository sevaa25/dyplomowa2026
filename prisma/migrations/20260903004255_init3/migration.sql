/*
  Warnings:

  - You are about to drop the column `UzytkownikNazwa` on the `Uzytkownik` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[Email]` on the table `Uzytkownik` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Uzytkownik_Haslo_key";

-- DropIndex
DROP INDEX "Uzytkownik_UzytkownikNazwa_key";

-- AlterTable
ALTER TABLE "Uzytkownik" DROP COLUMN "UzytkownikNazwa",
ADD COLUMN     "Email" TEXT,
ADD COLUMN     "Imie" TEXT,
ALTER COLUMN "Haslo" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Uzytkownik_Email_key" ON "Uzytkownik"("Email");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;
