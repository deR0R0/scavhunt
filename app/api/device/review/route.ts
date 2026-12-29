import { db } from "@/app/db"
import { deviceLocks, permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

// lets admins free (or lock) someone
export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ error: "Invalid Session" }, { status: 401 })
    }

    // check permissions
    const adminIonID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageOthers: permissions.canManageOthers }).from(permissions).where(eq(permissions.ionID, adminIonID)).limit(1)
    if(!perms?.canManageOthers) {
        return NextResponse.json({ error: "You need the \"Manage Others\" permission." }, { status: 403 })
    }

    const body = await request.json().catch(() => null)
    const id = body?.id
    const status = body?.status
    if(!Number.isInteger(id) || (status !== "locked" && status !== "cleared")) {
        return NextResponse.json({ error: "Malformed request" }, { status: 400 })
    }

    const [updated] = await db.update(deviceLocks).set({ status }).where(eq(deviceLocks.id, id)).returning({ ionID: deviceLocks.ionID })
    if(!updated) {
        return NextResponse.json({ error: "Lock does not exist in the database." }, { status: 400 })
    }

    console.log(`${adminIonID} set the device lock of ${updated.ionID} (id ${id}) to ${status}`)

    return NextResponse.json({ error: "None" }, { status: 200 })
}
