import { sendFirstbloodDiscord } from "@/app/actions/firstblood"
import { db } from "@/app/db"
import { challenges, permissions, solves } from "@/app/db/schema"
import { auth } from "@/app/lib/auth"
import { endDate, startDate } from "@/app/lib/config"
import { checkDevice, LOCKED_MESSAGE } from "@/app/lib/devices"
import { getChallengeSolves, getIonUsernameFromSession } from "@/app/lib/queries"
import { eq } from "drizzle-orm"
import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    // get the person
    const solverSession = await auth.api.getSession({ headers: request.headers })
    if(!solverSession) {
        return NextResponse.json({ message: "Invalid Session" }, { status: 401 })
    }

    // check banned?
    const solverIonID = await getIonUsernameFromSession(solverSession.user.id)
    const [perms] = await db.select({ canSolveChallenges: permissions.canSolveChallenges, canManageChallenges: permissions.canManageChallenges }).from(permissions).where(eq(permissions.ionID, solverIonID)).limit(1);
    const body = await request.json()

    // remember their device, even if they're banned. (admins are skipped)
    const isAdmin = perms?.canManageChallenges && perms.canSolveChallenges
    const isLocked = !isAdmin && await checkDevice(solverIonID, body?.fingerprint)

    if(perms && !perms.canSolveChallenges) {
        return NextResponse.json({ message: "You are banned from solving challenges." }, { status: 403 })
    }

    // check if they're evading a ban
    if(isLocked) {
        return NextResponse.json({ message: LOCKED_MESSAGE }, { status: 403 })
    }

    if(!body?.challengeID || !body.answer) {
        return NextResponse.json({ message: "Malformed submission" }, { status: 400 })
    }

    // check if scav has ended
    const now = Date.now()
    if(now < startDate.getTime() || now > endDate.getTime()) {
        return NextResponse.json({ message: "Scavhunt has ended." }, { status: 403 })
    }

    // get answer
    const [chall] = await db.select().from(challenges).where(eq(challenges.id, body.challengeID)).limit(1)
    if(!chall) {
        return NextResponse.json({ message: "Couldn't find specified challenge" }, { status: 500 })
    }
    
    // log their attempt
    console.log(`${solverIonID} attempted challenge ${chall.title} (ID: ${chall.id}) with answer: ${body.answer}`)

    if(chall.answer.toLowerCase() == body.answer.toLowerCase()) {
        // get the person details
        const solverGrad = solverSession.user.gradYear

        const allSolves = await getChallengeSolves();
        const solvesOnChallenge = allSolves.get(chall.id)
        let isFirstBlood = true;
        if(solvesOnChallenge) {
            isFirstBlood = solvesOnChallenge.length === 0;
        }

        // check if the class of already solved it
        if (solvesOnChallenge?.some((s) => s.classOf === String(solverGrad))) {
            return NextResponse.json({ message: "Your class has already solved this challenge." }, { status: 403 })
        }

        // calculate decreasing!!!
        let pointsEarned = chall.points
        if(chall.isDecreasing) {
            if(solvesOnChallenge) {
                pointsEarned = pointsEarned * (1 - (0.1 * solvesOnChallenge.length))
            }
        }

        // send to db!
        await db.insert(solves).values({ 
            challID: chall.id,
            personSolved: solverIonID,
            classOf: String(solverGrad),
            pointsEarned: Math.floor(pointsEarned),
            timeSolved: String(Math.floor(Date.now() / 1000))
        })

        // invalidate cache
        revalidateTag("solves", { expire: 0 })

        if(isFirstBlood) {
            sendFirstbloodDiscord(
                chall.title,
                String(solverGrad),
                pointsEarned,
                chall.category,
                `${solverIonID} (${solverSession.user.name})`,
                `${new Date().toISOString()}`
            )
        }

        return NextResponse.json({ message: "Correct Answer!", correct: true }, { status: 200 })
    }

    console.log(`${solverIonID} attempted a solve for challenge id ${chall.id} with the answer ${body.answer} while the correct answer is ${chall.answer}`)

    return NextResponse.json({ message: "Incorrect Answer", correct: false }, { status: 200 })
}