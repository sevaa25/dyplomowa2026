/*
  Warnings:

  - The primary key for the `Uzytkownik` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `Login` on the `Uzytkownik` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `Uzytkownik` table without a default value. This is not possible if the table is not empty.
  - Made the column `Email` on table `Uzytkownik` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Account" DROP CONSTRAINT "Account_userId_fkey";

-- DropForeignKey
ALTER TABLE "Test" DROP CONSTRAINT "Test_UzytkownikId_fkey";

-- DropForeignKey
ALTER TABLE "Uczestnictwo" DROP CONSTRAINT "Uczestnictwo_UzytkownikId_fkey";

-- DropIndex
DROP INDEX "Uzytkownik_Login_key";

-- AlterTable
ALTER TABLE "Account" ALTER COLUMN "userId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Test" ALTER COLUMN "UzytkownikId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Uczestnictwo" ALTER COLUMN "UzytkownikId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Uzytkownik" DROP CONSTRAINT "Uzytkownik_pkey",
DROP COLUMN "Login",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "UzytkownikId" DROP DEFAULT,
ALTER COLUMN "UzytkownikId" SET DATA TYPE TEXT,
ALTER COLUMN "Email" SET NOT NULL,
ADD CONSTRAINT "Uzytkownik_pkey" PRIMARY KEY ("UzytkownikId");
DROP SEQUENCE "Uzytkownik_UzytkownikId_seq";

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Test" ADD CONSTRAINT "Test_UzytkownikId_fkey" FOREIGN KEY ("UzytkownikId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Uczestnictwo" ADD CONSTRAINT "Uczestnictwo_UzytkownikId_fkey" FOREIGN KEY ("UzytkownikId") REFERENCES "Uzytkownik"("UzytkownikId") ON DELETE CASCADE ON UPDATE CASCADE;
