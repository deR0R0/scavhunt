"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { deviceLocks } from "../db/schema";

type Props = {
    locks: (typeof deviceLocks.$inferSelect)[]
}

const statusText = { locked: "Locked", flagged: "Needs review (can still solve)", cleared: "Freed" }
const reasonText = {
    cookie: "Same browser",
    "fingerprint+ip": "Similar device on the same network (likely)",
    fingerprint: "Similar device (could be a coincidence)",
    ip: "Same network (could be family or shared wifi)",
}

export default function AdminDeviceLocks({ locks }: Props) {
    const router = useRouter()
    const [isSaving, setIsSaving] = useState(false)

    async function setStatus(id: number, status: "locked" | "cleared") {
        setIsSaving(true)
        try {
            const response = await fetch("/api/device/review", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status }),
            })
            const data = await response.json()
            if(!response.ok) {
                toast.error(data.error)
                return
            }
            toast.success(status === "locked" ? "Locked account" : "Freed account")
            router.refresh()
        } catch {
            toast.error("Couldn't reach the server")
        } finally {
            setIsSaving(false)
        }
    }

    const buttonClass = "bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground disabled:opacity-50"

    return (
        <div className="mt-10">
            <h2 className="text-2xl mb-1">Ban Evasion</h2>
            <p className="text-text-primary/30 mb-5">Accounts that seem to share a device or network with a banned person. Shared computers can end up here too, so ask before assuming.</p>
            {
                locks.length === 0 ? <p>Nobody here.</p> : (
                    <div className="w-full overflow-x-auto rounded-xl border-3 border-foreground">
                        <table className="w-full min-w-200 border-collapse text-left [&_:is(th,td)]:border-foreground [&_:is(th,td)]:border-3 [&_:is(th,td)]:p-2">
                            <thead>
                                <tr>
                                    <th>Ion ID</th>
                                    <th>Banned Person</th>
                                    <th>Match</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    locks.map((lock) => (
                                        <tr key={lock.id}>
                                            <td>{lock.ionID}</td>
                                            <td>{lock.matchedIonID}</td>
                                            <td>{reasonText[lock.reason]}</td>
                                            <td suppressHydrationWarning>{new Date(Number(lock.timeMatched) * 1000).toLocaleString()}</td>
                                            <td>{statusText[lock.status]}</td>
                                            <td>
                                                <div className="flex flex-row gap-2">
                                                    {lock.status !== "cleared" && <button disabled={isSaving} onClick={() => setStatus(lock.id, "cleared")} className={buttonClass}>{lock.status === "locked" ? "Free" : "Dismiss"}</button>}
                                                    {lock.status !== "locked" && <button disabled={isSaving} onClick={() => setStatus(lock.id, "locked")} className={buttonClass}>Lock</button>}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                )
            }
        </div>
    )
}
