import AdminNavBar from "@/components/admin-navbar"
import Footer from "@/components/footer"

export default function TestsPage(){
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <AdminNavBar/>
            <main className="flex flex-1 flex-col">
                <h3 className="flex items-center justify-center mt-4 font-bold text-lg">Wybierz test</h3>
                
            </main>
            <Footer/>
        </div>
    )
}