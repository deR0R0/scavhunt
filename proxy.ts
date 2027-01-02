import { NextRequest, NextResponse } from "next/server";
import { auth } from "./app/lib/auth";
import { archiveMode, endDate, startDate } from "./app/lib/config";
import { getClientIP } from "./app/lib/ip";
import { getIonUsernameFromSession } from "./app/lib/queries";
import { permissions } from "./app/db/schema";
import { db } from "./app/db";
import { eq } from "drizzle-orm";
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
            console.log(`Recieved a request from ${session.user.name} (IP: ${getClientIP(request.headers) ?? "unknown, no X-Real-IP header"}) at ${new Date().toISOString()}`)
        }
        // check if after date, then check if they have perms
        // in archive mode, everyone can still look around after it ends (but not before it starts!)
        const isOver = Date.now() > endDate.getTime()
        if((Date.now() < startDate.getTime() || (isOver && !archiveMode)) && pathname !== "/scavover" && session) {
            const adderIonID = await getIonUsernameFromSession(session.user.id)
            const [perms] = await db.select({ canManageChallenges: permissions.canManageChallenges }).from(permissions).where(eq(permissions.ionID, adderIonID)).limit(1)
            if(!perms && pathname !== "/scavover") {
                res = NextResponse.redirect(new URL("/scavover", request.url))
            } else if(perms && !perms.canManageChallenges)  {
                res = NextResponse.redirect(new URL("/scavover", request.url))
            } else {
                res = NextResponse.next()
            }
        } else {
            res = NextResponse.next()
        }
    }

    for(const cookie of authHeaders.getSetCookie()) {
        res.headers.append("set-cookie", cookie);
    }

    return res
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*opengraph-image.*|.*twitter-image.*|favicon.ico|sitemap.xml|robots.txt|error(?:$|/)).*)',],
}