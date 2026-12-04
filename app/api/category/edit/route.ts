import { db } from "@/app/db"
import { categories, permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.redirect(new URL("/", request.url))
    }

    // check permissions
    const editorIonID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageChallenges: permissions.canManageChallenges }).from(permissions).where(eq(permissions.ionID, editorIonID)).limit(1)
    if(!perms?.canManageChallenges) {
        return NextResponse.redirect(new URL("/challenges", request.url))
    }

    const formData = await request.formData()
    const rawName = formData.get("name")
    const rawDescription = formData.get("description")

    if (typeof rawName !== "string" || rawName.trim() === "") {
        return NextResponse.json({ error: "Category name is required" }, { status: 400 })
    }
    if (typeof rawDescription !== "string") {
        return NextResponse.json({ error: "Description is required" }, { status: 400 })
    }

    // create the category row if it doesn't exist yet, otherwise update it
    await db.insert(categories)
        .values({ name: rawName, description: rawDescription })
        .onConflictDoUpdate({ target: categories.name, set: { description: rawDescription } })

    revalidateTag("categories", { expire: 0 })

    return NextResponse.redirect(new URL("/admin", request.url), 303)
}
