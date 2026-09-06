"use client"
import { githublogin, googlelogin } from "@/actions/auth";

export default function SignInButton(){
    return (
        <div>
            <button onClick={() => githublogin()}>Zaloguj się przez GitHub</button><br/>
            <button onClick={() => googlelogin()}>Zaloguj się przez Google</button><br/>
        </div>
    )
}