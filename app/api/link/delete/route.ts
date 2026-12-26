import { db } from "@/app/db"
import { challenges, inputTypeEnum, permissions, shortLinks } from "@/app/db/schema"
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

    // check if the link actually exists
    const linkExists = await db.$count(shortLinks, eq(shortLinks.id, ID))
    if(linkExists === 0) {
        return NextResponse.json({ error: "Short link does not exist in the database." }, { status: 400 })
    }

    // delete
    await db.delete(shortLinks).where(eq(shortLinks.id, ID))

    // invalidate the cache rq
    revalidateTag("shortLinks", { expire: 0 })

    console.log(`${adderIonID} DELETED a short link (of id ${ID})`)

    return NextResponse.json({ error: "None" }, { status: 200 })
}