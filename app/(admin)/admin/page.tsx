import AdminMain from "@/components/admin/admin-main"
import AdminNavBar from "@/components/admin/admin-navbar"
import Footer from "@/components/footer"

export default function AdminHomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AdminNavBar />
      <main className="flex flex-1 flex-col">
        <AdminMain />
      </main>
      <Footer />
    </div>
  )
}