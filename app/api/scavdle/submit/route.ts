import { db } from "@/app/db";
import { scavdle } from "@/app/db/schema";
import { auth } from "@/app/lib/auth";
import { scavdleEnabled, scavdleRollTimeSplits, startDate } from "@/app/lib/config";
import { getEP } from "@/app/lib/ep";
import { getIonUsernameFromSession, getScavdleRollsFromSplit } from "@/app/lib/queries";
import { ScavdleRoll } from "@/app/scavdle/page";
import { revalidateTag } from "next/cache";
import { after, NextRequest, NextResponse } from "next/server";

const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY

export async function POST(request: NextRequest) {
    if(!TURNSTILE_SECRET) {
        return NextResponse.json({ message: "Turnstile not setup correct." }, { status: 500 })
    }

    // check their session
    const session = await auth.api.getSession({ headers: request.headers })
    if(!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const token = data.turnstileToken;

    if(!token) {
        return NextResponse.json({ message: "Missing turnstile token" }, { status: 400 })
    }

    // verify turnstile key. IMPORTANT
    const formData = new URLSearchParams();
    formData.append("secret", TURNSTILE_SECRET)
    formData.append("response", token)

    // this is kind of useless because people are probably running bots on their home computers,
    // so their home ip won't be flagged. regardless
    const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for");
    if(ip) {
        formData.append("remoteip", ip);
    }

    const verifyResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: formData
    })

    const verdict = await verifyResponse.json();
    if(!verdict.success) {
        console.log("Detected bot.")
        return NextResponse.json({ message: "Bot verification failed" }, { status: 403 })
    }

    // check disabled
    if(!scavdleEnabled) {
        return NextResponse.json({ message: "Scavdle is disabled. "}, { status: 403 })
    }

    // generate their random number
    const number = Math.floor(Math.random() * 1_000_001)
    const ep = getEP(number)

    // determine the current split
    const startUnix = Math.floor(startDate.getTime() / 1000)
    const diff = Math.floor(Date.now() / 1000) - startUnix
    const split = Math.floor(diff / (scavdleRollTimeSplits * 60))

    // check if they have already rolled in this split
    const rollsWithinSplit: ScavdleRoll[] = await getScavdleRollsFromSplit(split);
    const personRolled = await getIonUsernameFromSession(session.user.id)
    if(rollsWithinSplit.some((roll) => roll.personRolled === personRolled)) {
        // note: this doesn't include "Retry-after: " header because the frontend
        // SHOULD just prevent this in the first place.
        // otherwise, this is just server-sided validation that the user can't roll
        return NextResponse.json({ message: "User has already rolled in this split." }, { status: 429 })
    }

    // send to db!
    after(async () => {
        await db.insert(scavdle).values({
            personRolled: personRolled,
            classOf: String(session.user.gradYear),
            valueRolled: number,
            entropyPoints: ep,
            timeRolled: String(Math.floor(Date.now() / 1000)),
            split: split,
        })

        // invalidate cache
        revalidateTag("scavdleRolls", { expire: 0 })
    });

    console.log(`Student ${personRolled} rolled a ${number} and got entropy points ${ep} at ${Math.floor(Date.now() / 1000)}`)

    return NextResponse.json({ message: `Rolled a ${number}. EP: ${ep}`, number: number, points: ep }, { status: 200 })
}