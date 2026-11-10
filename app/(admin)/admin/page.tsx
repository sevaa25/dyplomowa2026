import AdminMain from "@/components/admin/shared/admin-main"
import NavBar from "@/components/admin/shared/admin-navbar"
import Footer from "@/components/shared/footer"

export default function AdminHomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={true}/>
      <main className="flex flex-1 flex-col">
        <AdminMain />
      </main>
      <Footer />
    </div>
  )
}