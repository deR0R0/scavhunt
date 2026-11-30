import { db } from "@/app/db"
import { challenges } from "@/app/db/schema"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    const body = await request.json()
    if(!body.challengeID || !body.answer) {
        return NextResponse.json({ message: "Malformed submission" }, { status: 400 })
    }

    // get answer
    const [chall] = await db.select().from(challenges).where(eq(challenges.id, body.challengeID)).limit(1)
    if(!chall) {
        return NextResponse.json({ message: "Couldn't find specified challenge" }, { status: 500 })
    }

    if(chall.answer == body.answer) {
        return NextResponse.json({ message: "Correct Answer!", correct: true }, { status: 200 })
    }

    return NextResponse.json({ message: "Incorrect Answer", correct: false }, { status: 200 })
}