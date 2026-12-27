"use client";

import { authClient } from "@/app/lib/auth-client";
import { guestEmail } from "@/app/lib/guest-config";
import { useState } from "react";
import { toast } from "sonner";

export default function GuestSignin() {
    const [isLoading, setIsLoading] = useState(false)

    const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        setIsLoading(true)
        try {
            const { error } = await authClient.signIn.email({
                email: guestEmail(String(formData.get("username"))),
                password: String(formData.get("password")),
                callbackURL: "/challenges",
            })
            if(error) {
                toast.error(error.status === 429 ? "Too many attempts. Try again in a bit." : "Wrong username or password")
            }
        } catch {
            toast.error("Couldn't reach the server")
        } finally {
            setIsLoading(false)
        }
    }

    const inputClass = "bg-lighter-foreground rounded-md h-9 outline-0 px-2 placeholder-text-primary/20"

    return (
        <details className="mt-3">
            <summary className="cursor-pointer text-sm text-text-primary/50">No Ion account?</summary>
            <form onSubmit={signIn} className="flex flex-col gap-2 mt-2">
                <input name="username" aria-label="Username" placeholder="username" autoComplete="username" autoCapitalize="none" required className={inputClass}/>
                <input name="password" aria-label="Password" placeholder="password" type="password" autoComplete="current-password" required className={inputClass}/>
                <button disabled={isLoading} className="px-4 py-2 bg-foreground rounded-xl hover:bg-lighter-foreground disabled:opacity-50">
                    Sign In (Guest)
                </button>
            </form>
        </details>
    )
}
