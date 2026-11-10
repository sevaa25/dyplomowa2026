import NavBar from "@/components/admin/shared/admin-navbar";
import MainTab from "@/components/app/main-tab";
import Footer from "@/components/shared/footer";

export default async function Home() {

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
        <MainTab/>
      </main>
      <Footer/>
    </div>
  )
}

