import NavBar from "@/components/admin/shared/admin-navbar";
import TestWizard from "@/components/admin/test-creator/test-wizard";
import Footer from "@/components/shared/footer";
import {dto_categories } from "@/data/categories-ui";
import { categories } from "@/data/tests-data";
import { notFound } from "next/navigation";

interface TestCreatorPageProps {
    params: Promise<{category: string}>
}

export default async function TestCreatorPage({params}: TestCreatorPageProps){
    const { category } = await params;
    const dto_category = dto_categories.find((cat)=> cat.slug === category)
    const categoryMatched = categories.find((cat) => cat.name === dto_category?.name);

    if(!categoryMatched){
        notFound();
    }

     return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <NavBar isAdminView={true}/>
            <main className="flex flex-1 flex-col">
                <TestWizard initialCategory={categoryMatched}/>
            </main>
            <Footer/>
        </div>
    )
}