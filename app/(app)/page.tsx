"use server"

import { auth } from "@/auth";
import SignOutButton from "@/components/auth/sign-out-button";
import Image from "next/image";
import Link from "next/link";

export default async function Home() {
  const session = await auth();

  if(!session?.user) return null;

  return (
    <div>
      <h1>Witaj na stronie głównej, {session.user.name}</h1>
      <p>Twój email: {session.user.email}</p>
      {session.user.image && (
        <Image src={session.user.image} width={40} height={40} alt="Avatar" style={{borderRadius: "50%"}}/>
      )}
      <SignOutButton/>
      {session.user.rola === "ADMIN" && (
        <Link href="/admin">Przejdź do panelu admina</Link>
      )}
      
    </div>
  )
}

