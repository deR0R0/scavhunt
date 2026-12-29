import { db } from "@/app/db"
import { permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { checkDevice } from "@/app/lib/devices"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

// called when someone opens the challenges page
export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ message: "Invalid Session" }, { status: 401 })
    }

    const ionID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select().from(permissions).where(eq(permissions.ionID, ionID)).limit(1)
    // admins help people on their devices, so don't track them
    if(perms?.canManageChallenges && perms.canSolveChallenges) {
        return NextResponse.json({ locked: false }, { status: 200 })
    }

    const body = await request.json().catch(() => null)
    const locked = await checkDevice(ionID, body?.fingerprint)

    return NextResponse.json({ locked }, { status: 200 })
}
