import { db } from "@/app/db"
import { challenges, permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ message: "Invalid Session" }, { status: 401 })
    }

    // check permissions
    const adderIonID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageChallenges: permissions.canManageChallenges }).from(permissions).where(eq(permissions.ionID, adderIonID)).limit(1)
    if(!perms.canManageChallenges)  {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const formData = await request.formData()
    const rawID = formData.get("id")
    if (typeof rawID !== "string" || rawID.trim() === "") {
        return NextResponse.json({ error: "Challenge ID is missing!" }, { status: 400 })
    }
    const ID = parseInt(rawID, 10)
    
    // check if the challenge actually exists
    const challExists = await db.$count(challenges, eq(challenges.id, ID))
    if(challExists === 0) {
        return NextResponse.json({ error: "Challenge does not exist in the database." }, { status: 400 })
    }

    // delete
    await db.delete(challenges).where(eq(challenges.id, ID))

    // invalidate the cache rq
    revalidateTag("challenges", { expire: 0 })

    console.log(`${adderIonID} DELETED a challenge! (of id ${ID})`)

    return NextResponse.json({ error: "None" }, { status: 200 })
}