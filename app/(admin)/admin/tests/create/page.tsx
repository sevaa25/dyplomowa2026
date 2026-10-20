import AdminNavBar from "@/components/admin-navbar";
import Footer from "@/components/footer";
import TestCategorySelect from "@/components/test-category-selector";

export default function TestCration(){
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <AdminNavBar/>
            <main className="flex flex-1 flex-col">
                <TestCategorySelect/>
            </main>
            <Footer/>
        </div>
    )
}