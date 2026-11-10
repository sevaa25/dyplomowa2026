import NavBar from "@/components/admin/shared/admin-navbar";
import FAQ from "@/components/app/faq";
import Footer from "@/components/shared/footer";


export default async function FAQHome() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
        <FAQ/>
      </main>
      <Footer/>
    </div>
  )
}