import NavBar from "@/components/admin/shared/admin-navbar";
import Footer from "@/components/shared/footer";
import TestList from "@/components/shared/test-list";
import prisma from "@/lib/prisma";
import { Suspense } from "react";


export default async function TestsPage() {
  const tests = await prisma.test.findMany({
        orderBy: {updatedAt: "desc"},
        include: {
            Uzytkownik: {
                select: {Imie: true, Email: true}
            },
            KategorieTestu: {
                include: {
                    Kategoria: {
                        select: {KategoriaId: true, KategoriaWartoscTekstowa: true}
                    }
                }
            }
        }
    });

    const categories = await prisma.kategoria.findMany({
        select: { KategoriaId: true, KategoriaWartoscTekstowa: true },
        orderBy: { KategoriaWartoscTekstowa: "asc"}
    })

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<div>Łądowanie testów...</div>}>
          <TestList existingTests={tests} existingCategories={categories} isAdmin={false} baseHref="/admin/tests"/>
        </Suspense>
      </main>
      <Footer/>
    </div>
  )
}