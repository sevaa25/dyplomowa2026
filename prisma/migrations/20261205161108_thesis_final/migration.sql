-- DropForeignKey
ALTER TABLE "OdpowiedzUzytkownika" DROP CONSTRAINT "OdpowiedzUzytkownika_OdpowiedzId_fkey";

-- AddForeignKey
ALTER TABLE "OdpowiedzUzytkownika" ADD CONSTRAINT "OdpowiedzUzytkownika_OdpowiedzId_fkey" FOREIGN KEY ("OdpowiedzId") REFERENCES "Odpowiedz"("OdpowiedzId") ON DELETE CASCADE ON UPDATE CASCADE;
