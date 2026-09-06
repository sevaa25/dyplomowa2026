"use server"

import { auth } from "@/auth";
import SignInButton from "@/components/sign-in-button";
import SignOutButton from "@/components/sign-out-button";
import Image from "next/image";

export default async function Home() {
  const session = await auth();

  if(session?.user){
    return (
      <div>
        <h1>Witaj na stronie głównej, {session.user.name}</h1>
        <p>Twój email: {session.user.email}</p>
        {session.user.image && (
          <Image src={session.user.image} width={40} height={40} alt="Avatar" style={{borderRadius: "50%"}}/>
        )}
        <SignOutButton/>
      </div>
    )
  }

  return (
    <div>
      <p>Nie jesteś zalogowany</p>
      <SignInButton/>
    </div>
  );
}
