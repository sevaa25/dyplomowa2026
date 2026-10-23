import AdminNavBar from "@/components/admin/admin-navbar";
import TestWizard from "@/components/admin/test-creator/test-wizard";
import Footer from "@/components/footer";
import { categories } from "@/data/categories-ui";
import { notFound } from "next/navigation";

interface TestCreatorPageProps {
    params: Promise<{category: string}>
}

export default async function TestCreatorPage({params}: TestCreatorPageProps){
    const { category } = await params;
    const isCategoryMatching = categories.find((cat) => cat.slug === category);

    if(!isCategoryMatching){
        notFound();
    }

     return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <AdminNavBar/>
            <main className="flex flex-1 flex-col">
                <TestWizard/>
            </main>
            <Footer/>
        </div>
    )
}