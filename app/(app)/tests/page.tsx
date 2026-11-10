import NavBar from "@/components/admin/shared/admin-navbar";
import Footer from "@/components/shared/footer";


export default async function TestsPage() {

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">

        
      </main>
      <Footer/>
    </div>
  )
}