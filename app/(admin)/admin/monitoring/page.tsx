import NavBar from "@/components/admin/shared/admin-navbar"
import Footer from "@/components/shared/footer"
import TestList from "@/components/shared/test-list"
import prisma from "@/lib/prisma"
import { Suspense } from "react";

export default async function MonitoringPage() {
    const tests = await prisma.test.findMany({
        orderBy: { updatedAt: "desc" },
        include: {
            Uzytkownik: {
                select: { Imie: true, Email: true }
            },
            KategorieTestu: {
                include: {
                    Kategoria: {
                        select: { KategoriaId: true, KategoriaWartoscTekstowa: true }
                    }
                }
            }
        }
    });

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <NavBar isAdminView={true} />
            <main className="flex flex-1 flex-col">
                <Suspense fallback={<div>Łądowanie strony...</div>}>
                    <TestList existingTests={tests} isMonitoring={true} baseHref="/admin/monitoring" />
                </Suspense>
            </main>
            <Footer />
        </div>
    )
}