import { db } from "@/app/db"
import { challenges, permissions, solves } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { revalidateTag } from "next/cache"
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
        // get the person
        const solverSession = await auth.api.getSession({ headers: request.headers })
        if(!solverSession) {
            return NextResponse.json({ message: "Invalid Session" }, { status: 401 })
        }
        // get the person details
        const solverIonID = await getIonUsernameFromSession(solverSession.user.id)
        const solverGrad = solverSession.user.gradYear
        // check perms
        const [perms] = await db.select({ canSolveChallenges: permissions.canSolveChallenges }).from(permissions).where(eq(permissions.ionID, solverIonID)).limit(1);
        if(!perms.canSolveChallenges) {
            return NextResponse.json({ message: "You are banned from solving challenges." }, { status: 403 })
        }
        // send to db!
        await db.insert(solves).values({ 
            challID: chall.id,
            personSolved: solverIonID,
            classOf: String(solverGrad),
            pointsEarned: chall.points,
            timeSolved: String(Math.floor(Date.now() / 1000))
        })
        // invalidate cache
        revalidateTag("solves", { expire: 0 })
        return NextResponse.json({ message: "Correct Answer!", correct: true }, { status: 200 })
    }

    return NextResponse.json({ message: "Incorrect Answer", correct: false }, { status: 200 })
}