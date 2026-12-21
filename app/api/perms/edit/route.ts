import { db } from "@/app/db"
import { permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ message: "Invalid Session" }, { status: 401 })
    }

    // check permissions
    const adderIonID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageOthers: permissions.canManageOthers }).from(permissions).where(eq(permissions.ionID, adderIonID)).limit(1)
    if(!perms.canManageOthers)  {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const formData = await request.formData()
    const rawID = formData.get("id")
    const rawIonID = formData.get("ion")
    const rawManageOthers = formData.get("manageOthers")
    const rawManageChallenges = formData.get("manageChallenges")
    const rawChallengeBanned = formData.get("challengeBanned")

    // check the actual strings
    if (typeof rawIonID !== "string" || rawIonID.trim() === "") {
        return NextResponse.json({ error: "IonID is required" }, { status: 400 })
    }
    if (typeof rawID !== "string" || rawID.trim() === "") {
        return NextResponse.json({ error: "Permission ID is missing!" }, { status: 400 })
    }
    const ID = parseInt(rawID, 10)

    // convert string to boolean
    const manageOthers = rawManageOthers === "on"
    const manageChallenges = rawManageChallenges === "on"
    const challengeBanned = rawChallengeBanned === "on"

    // check if the challenge actually exists
    const permExists = await db.$count(permissions, eq(permissions.id, ID))
    if(permExists === 0) {
        return NextResponse.json({ error: "Permission does not exist in the database." }, { status: 400 })
    }

    // send to db
    await db.update(permissions).set({
        ionID: rawIonID,
        canManageOthers: manageOthers,
        canManageChallenges: manageChallenges,
        canSolveChallenges: !challengeBanned
    }).where(eq(permissions.id, ID))

    console.log(`${adderIonID} modified an existing permission (of id ${ID})`)

    return NextResponse.json({ error: "None" }, { status: 200 })
}