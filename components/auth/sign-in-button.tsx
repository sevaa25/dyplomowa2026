"use client"

import { githublogin, googlelogin } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { FaGithub, FaGoogle } from "react-icons/fa6"

export default function SignInButton() {
  return (
    <div className="flex flex-col gap-2.5">
      <Button type="button" variant="outline" onClick={() => githublogin()}
        className="h-10 w-full border-ice/20 bg-navy-dark/60 text-ice transition-colors hover:border-ice/40 hover:bg-navy-dark hover:text-white" >
        <FaGithub className="mr-2 h-4 w-4" />
        Zaloguj się przez GitHub
      </Button>

      <Button type="button" variant="outline" onClick={() => googlelogin()}
        className="h-10 w-full border-ice/20 bg-navy-dark/60 text-ice transition-colors hover:border-ice/40 hover:bg-navy-dark hover:text-white">
        <FaGoogle className="mr-2 h-4 w-4" />
        Zaloguj się przez Google
      </Button>
    </div>
  )
}