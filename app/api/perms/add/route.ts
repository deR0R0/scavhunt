import { db } from "@/app/db"
import { permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // check permissions
    const adderIonID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageOthers: permissions.canManageOthers }).from(permissions).where(eq(permissions.ionID, adderIonID)).limit(1)
    if(!perms.canManageOthers) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const formData = await request.formData()
    const rawIonID = formData.get("ion")
    const rawCanManageOthers = formData.get("manageOthers")
    const rawCanManageChallenges = formData.get("manageChallenges")
    const rawChallengeBanned = formData.get("challengeBanned")

    // check the actual strings
    if (typeof rawIonID !== "string" || rawIonID.trim() === "") {
        return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    // convert string to boolean
    const canManageOthers = rawCanManageOthers === "on"
    const canManageChallenges = rawCanManageChallenges === "on"
    const challengeBanned = rawChallengeBanned === "on"

    // send to db
    await db.insert(permissions).values({
        ionID: rawIonID,
        canManageOthers: canManageOthers,
        canManageChallenges: canManageChallenges,
        canSolveChallenges: !challengeBanned
    })

    console.log(`${adderIonID} added a new person (${rawIonID}) to permissions`)

    return NextResponse.json({ error: "None" }, { status: 200 })
}