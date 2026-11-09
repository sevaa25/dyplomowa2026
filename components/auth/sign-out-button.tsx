"use client"
import { logout } from "@/actions/auth"
import { Button } from "../ui/button"
import Link from "next/link"

export default function SignOutButton(){
    return(
        <Button variant="ice" onClick={() => logout()}><Link href="/">Wyloguj się</Link></Button>
    )
}