import { NextRequest, NextResponse } from "next/server";
import { auth } from "./app/lib/auth";

export async function proxy(request: NextRequest) {
    var session;
    try {
        session = await auth.api.getSession({ headers: request.headers });
    } catch (err) {
        return NextResponse.redirect(new URL("/error", request.url))
    }

    if(!session) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/challenges/:path*", "/scavdle/:path*", "/leaderboard/:path*", "/profile/:path*", "/admin/:path*"]
}