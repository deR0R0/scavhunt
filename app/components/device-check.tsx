"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getFingerprint } from "../lib/fingerprint";

export default function DeviceCheck({ isLocked }: { isLocked: boolean }) {
    const router = useRouter()

    useEffect(() => {
        const check = async () => {
            try {
                const res = await fetch("/api/device/check", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ fingerprint: await getFingerprint() }),
                })
                if(!res.ok) return
                const data = await res.json()
                // refresh so the locked message shows up
                if(data.locked !== isLocked) router.refresh()
            } catch (err) {
                console.error("Device check failed", err)
            }
        }
        check()
    }, [isLocked, router])

    return null
}
