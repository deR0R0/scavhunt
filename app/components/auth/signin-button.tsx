"use client";

import { authClient } from "@/app/lib/auth-client";
import { LogIn } from "lucide-react";


export default function SigninButton() {
    const signIn = async () => {
        await authClient.signIn.social({ provider: "ion", callbackURL: "/challenges"})
    }
    return (
        <button className="px-4 py-2 bg-foreground text-xl rounded-xl hover:bg-lighter-foreground flex flex-row gap-2 items-center justify-center" onClick={signIn}>
            <LogIn/>Sign In (Ion)
        </button>
    )
}