import { NextRequest, NextResponse } from "next/server";
import { auth } from "./app/lib/auth";

export async function proxy(request: NextRequest) {
    var session;
    try {
        session = await auth.api.getSession({ headers: request.headers });
    } catch (err) {
        console.error(err)
        return NextResponse.redirect(new URL("/error", request.url))
    }

    if(!session) {
        if(request.nextUrl.pathname === "/") {
            return NextResponse.next();
        }
        return NextResponse.redirect(new URL("/", request.url));
    }

    if(request.nextUrl.pathname === "/") {
        return NextResponse.redirect(new URL("/challenges", request.url))
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|error(?:$|/)).*)',],
}