import NavBar from "@/components/admin/shared/admin-navbar";
import Footer from "@/components/shared/footer";
import TestCategorySelect from "@/components/shared/test-category-selector";

export default function TestCration(){
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <NavBar isAdminView={true}/>
            <main className="flex flex-1 flex-col">
                <TestCategorySelect mode="create"/>
            </main>
            <Footer/>
        </div>
    )
}