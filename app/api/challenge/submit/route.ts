import { NextResponse } from "next/server"

export async function POST(request: Request) {
    const body = await request.json()
    if(!body.challengeID || !body.answer) {
        return NextResponse.json({ message: "Malformed submission" }, { status: 400 })
    }
    return NextResponse.json({ message: "Incorrect Answer", correct: true }, { status: 200 })
}