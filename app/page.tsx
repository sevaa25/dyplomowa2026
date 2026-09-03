"use client"
import { login, logout } from "@/actions/auth";


export default function Home() {
  return (
    <>
      <p>You are not signed in</p>
      <button onClick={() => login()}>Sign In With GitHub</button>
      <button onClick={() => logout()}>Sign Out With GitHub</button>
    </>
  );
}
