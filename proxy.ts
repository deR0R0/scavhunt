import { NextRequest, NextResponse } from "next/server";
import { auth } from "./app/lib/auth";
// TODO: remove redundant session checks in api routes and use proxy.ts to pass in (as a header) the user details.
export async function proxy(request: NextRequest) {
    var result;
    try {
        result = await auth.api.getSession({ headers: request.headers, returnHeaders: true });
    } catch (err) {
        console.error("Error while trying to verify a user's session: "+err);
        return NextResponse.redirect(new URL("/error", request.url))
    }

    const { headers: authHeaders, response: session } = result;
    const { pathname } = request.nextUrl

    let res: NextResponse
    if(!session && pathname !== "/") {
        res = NextResponse.redirect(new URL("/", request.url));
    } else if (session && pathname === "/") {
        console.log(`Redirected ${session.user.name} from / to /challenges`)
        res = NextResponse.redirect(new URL("/challenges", request.url))
    } else {
        if(session) {
            console.log(`Recieved a request from ${session.user.name}`)
        }
        res = NextResponse.next()
    }

    for(const cookie of authHeaders.getSetCookie()) {
        res.headers.append("set-cookie", cookie);
    }

    return res
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|error(?:$|/)).*)',],
}