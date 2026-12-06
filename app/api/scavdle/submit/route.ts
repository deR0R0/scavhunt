import { getEP } from "@/app/lib/ep";
import { NextRequest, NextResponse } from "next/server";

const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY

export async function POST(request: NextRequest) {
    if(!TURNSTILE_SECRET) {
        return NextResponse.json({ message: "Turnstile not setup correct." }, { status: 500 })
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

    // generate their random number
    const number = Math.floor(Math.random() * 1_000_001)
    const ep = getEP(number)

    return NextResponse.json({ message: `Rolled a ${number}. EP: ${ep}`, number: number, points: ep }, { status: 200 })
}