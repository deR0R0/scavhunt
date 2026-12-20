"use client";

import { authClient } from "@/app/lib/auth-client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SignoutButton() {
    const router = useRouter()
    const logout = async () => {
        await authClient.signOut()
        await router.refresh()
    }
    
    return (
        <button onClick={logout} className="px-4 py-2 bg-foreground text-xl rounded-xl hover:bg-lighter-foreground flex flex-row gap-2 items-center">
            <LogOut/>Log Out
        </button>
    )
}