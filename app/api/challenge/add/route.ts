import { db } from "@/app/db"
import { challenges, inputTypeEnum, permissions } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

type InputType = (typeof inputTypeEnum.enumValues)[number]

function isInputType(value: string): value is InputType {
    return (inputTypeEnum.enumValues as readonly string[]).includes(value)
}

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // check permissions
    const adderIonID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageChallenges: permissions.canManageChallenges }).from(permissions).where(eq(permissions.ionID, adderIonID)).limit(1)
    if(!perms.canManageChallenges)  {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const formData = await request.formData()
    const rawTitle = formData.get("title")
    const rawCategory = formData.get("category")
    const rawDescription = formData.get("description")
    const rawInputType = formData.get("inputType")
    const rawAnswer = formData.get("answer")
    const rawPoints = formData.get("points")
    const rawIsDecreasing = formData.get("isDecreasing")
    const rawIsHidden = formData.get("isHidden")

    // check the actual strings
    if (typeof rawTitle !== "string" || rawTitle.trim() === "") {
        return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }
    if (typeof rawCategory !== "string" || rawCategory.trim() === "") {
        return NextResponse.json({ error: "Category is required" }, { status: 400 })
    }
    if (typeof rawDescription !== "string" || rawDescription.trim() === "") {
        return NextResponse.json({ error: "Description is required" }, { status: 400 })
    }
    if (typeof rawAnswer !== "string" || rawAnswer.trim() === "") {
        return NextResponse.json({ error: "Answer is required" }, { status: 400 })
    }
    if (typeof rawInputType !== "string" || rawInputType.trim() === "") {
        return NextResponse.json({ error: "Input type is required" }, { status: 400 })
    }
    // check the input type
    if(!isInputType(rawInputType)) {
        return NextResponse.json({ error: "Input type not supported" }, { status: 400 })
    }

    // convert points to int
    if (typeof rawPoints !== "string" || rawInputType.trim() === "") {
        return NextResponse.json({ error: "Points is required" }, { status: 400 })
    }
    const points = parseInt(rawPoints, 10)

    // convert string to boolean
    const isDecreasing = rawIsDecreasing === "on"
    const isHidden = rawIsHidden === "on"

    // send to db
    await db.insert(challenges).values({
        title: rawTitle.trim(),
        description: rawDescription.trim(),
        category: rawCategory.trim(),
        inputType: rawInputType,
        answer: rawAnswer.trim().toLowerCase(),
        points: points,
        isDecreasing: isDecreasing,
        isHidden: isHidden,
    })

    // invalidate the cache rq
    revalidateTag("challenges", { expire: 0 })

    console.log(`${adderIonID} added a new challenge "${rawTitle}" to the board`)

    return NextResponse.json({ error: "None" }, { status: 200 })
}