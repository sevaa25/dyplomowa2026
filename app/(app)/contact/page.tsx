import NavBar from "@/components/admin/shared/admin-navbar";
import ContactSection from "@/components/contact";
import Footer from "@/components/footer";

export default async function Contact() {

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
        <ContactSection/>
      </main>
      <Footer/>
    </div>
  )
}