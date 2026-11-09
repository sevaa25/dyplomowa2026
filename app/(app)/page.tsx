"use server"

import { auth } from "@/auth";
import NavBar from "@/components/admin/shared/admin-navbar";
import Footer from "@/components/footer";

export default async function Home() {
  const session = await auth();

  if(!session?.user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavBar isAdminView={false}/>
      <main className="flex flex-1 flex-col">
      </main>
      <Footer/>
    </div>
  )
}

