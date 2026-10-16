import AdminNavBar from "@/components/admin-navbar";
import Footer from "@/components/footer";
import TestCategorySelect from "@/components/test-category-selector";

export default function TestCration(){
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <AdminNavBar/>
            <main className="flex flex-1 flex-col">
                <h3 className="flex items-center justify-center mt-4 font-bold text-lg">Wybierz kategorię nowego testu</h3>
                <TestCategorySelect/>
            </main>
            <Footer/>
        </div>
    )
}