import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { db } from "@/app/db/index"
import { APIError, createAuthMiddleware } from "better-auth/api";
import { genericOAuth } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import * as schema from "@/app/db/auth-schema"
import { DEMO_EMAIL, DEMO_ENABLED } from "@/app/lib/demo-config"

const ION_CLIENT_ID = process.env.ION_OAUTH_CLIENT_ID;
const ION_CLIENT_SECRET = process.env.ION_OAUTH_CLIENT_SECRET;

if(ION_CLIENT_ID === undefined) {
    throw("ION_OAUTH_CLIENT_ID must be defined in .env.local. Get a client id @ https://ion.tjhsst.edu/oauth/applications")
}

if(ION_CLIENT_SECRET === undefined) {
   throw("ION_OAUTH_CLIENT_SECRET must be defined in .env.local. Get a client id @ https://ion.tjhsst.edu/oauth/applications") 
}

export const auth = betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema, schemaName: "scavhunt" }),
    emailAndPassword: {
        enabled: true, // used by guests (create-user.ts) and the demo account
        disableSignUp: true,
    },
    disabledPaths: ["/update-user"], // otherwise anyone can change their own gradYear
    hooks: {
        // the demo password is public, so block it if a demo user is left over in the db
        before: createAuthMiddleware(async (ctx) => {
            if(!DEMO_ENABLED && ctx.path === "/sign-in/email" && String(ctx.body?.email).toLowerCase() === DEMO_EMAIL) {
                throw new APIError("UNAUTHORIZED", { message: "Invalid email or password" })
            }
        }),
    },
    session: {
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 * 60 minutes = 5 minute long cache
        }
    },
    user: {
        additionalFields: {
            gradYear: { type: "number", required: false }
        },
    },
    plugins: [
        genericOAuth({
            config: [{
                providerId: "ion",
                clientId: ION_CLIENT_ID,
                clientSecret: ION_CLIENT_SECRET,
                authorizationUrl: "https://ion.tjhsst.edu/oauth/authorize/",
                tokenUrl: "https://ion.tjhsst.edu/oauth/token/",
                scopes: ["read"],
                getUserInfo: async (tokens) => {
                    const res = await fetch("https://ion.tjhsst.edu/api/profile?format=json", {
                        headers: { Authorization: `Bearer ${tokens.accessToken}` },
                    });
                    if (!res.ok) return null;
                    const profile = await res.json();
                    console.log("New Sign Up! ", { name: profile.display_name, id: profile.ion_username, grad: profile.graduation_year })
                    return {
                        id: String(profile.ion_username),
                        name: profile.display_name,
                        email: `${profile.id}@ion.placeholder.invalid`, // store a fake email - we dont really need to store people's emails. if we need to later, it would be email: profile.tj_email
                        emailVerified: false,
                        gradYear: Number(profile.graduation_year)
                    };
                },
                mapProfileToUser: (profile) => {
                    return { gradYear: profile.gradYear }
                }
            }],
        }),
        nextCookies(),
    ]
})