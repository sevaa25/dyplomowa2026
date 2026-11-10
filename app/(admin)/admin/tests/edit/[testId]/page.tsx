import NavBar from "@/components/admin/shared/admin-navbar";
import TestEditor from "@/components/admin/test-editor";
import Footer from "@/components/shared/footer";
import { getTestForEdit } from "@/lib/services/get-test";
import { notFound } from "next/navigation";

interface TestEditorPageProps {
    params: Promise<{testId: string}>
}

export default async function TestEditorPage({params}: TestEditorPageProps){
    const {testId} = await params;
    const testContext = await getTestForEdit(testId);
    if(!testContext) return notFound();

    return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
        <NavBar isAdminView={true}/>
        <main className="flex-1 px-4 py-8 sm:px-8">
            <TestEditor testContext={testContext}/>
        </main>
        <Footer/>
    </div>
  );
}