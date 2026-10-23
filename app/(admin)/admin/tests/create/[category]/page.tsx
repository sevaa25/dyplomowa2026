import AdminNavBar from "@/components/admin/admin-navbar";
import TestWizard from "@/components/admin/test-creator/test-wizard";
import Footer from "@/components/footer";

export default function TestCreatorPage(){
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