"use client"
import { githublogin, githublogout, googlelogin, googlelogout } from "@/actions/auth";


export default function Home() {
  return (
    <>
      <p>You are not signed in</p>
      <button onClick={() => githublogin()}>Sign In With GitHub</button>
      <button onClick={() => githublogout()}>Sign Out With GitHub</button>
      <button onClick={() => googlelogin()}>Sign In With Google</button>
      <button onClick={() => googlelogout()}>Sign Out With Google</button>

    </>
  );
}
