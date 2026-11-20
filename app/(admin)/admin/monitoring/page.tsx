import NavBar from "@/components/admin/shared/admin-navbar";
import Footer from "@/components/shared/footer";

export default function Home(){
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <NavBar isAdminView={true}/>
            <main className="flex flex-1 flex-col">
            </main>
            <Footer/>
        </div>
    )
}