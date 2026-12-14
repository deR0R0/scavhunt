"use server";

import { db } from "@/app/db";
import { account, user } from "@/app/db/auth-schema";
import { permissions } from "@/app/db/schema";
import { auth } from "@/app/lib/auth";
import { DEMO_ENABLED } from "@/app/lib/demo-config";
import { hashPassword } from "better-auth/crypto";
import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const DEMO_ID = "demo";
const DEMO_EMAIL = "demo@demo.placeholder.invalid";
const DEMO_PASSWORD = "demo-account";

// upserts the demo user on every login so any changes made by a previous demo visitor (name, password) get reset
export async function signInAsDemo() {
    if (!DEMO_ENABLED) redirect("/");

    const password = await hashPassword(DEMO_PASSWORD);
    const now = new Date();

    await db.insert(user)
        .values({ id: DEMO_ID, name: "Demo User", email: DEMO_EMAIL, emailVerified: true })
        .onConflictDoUpdate({ target: user.id, set: { name: "Demo User", email: DEMO_EMAIL, image: null } });

    // the "ion" account is what getIonUsernameFromSession reads, the "credential" account is what lets us sign in
    await db.insert(account)
        .values([
            { id: "demo-ion", accountId: DEMO_ID, providerId: "ion", userId: DEMO_ID, updatedAt: now },
            { id: "demo-credential", accountId: DEMO_ID, providerId: "credential", userId: DEMO_ID, password, updatedAt: now },
        ])
        .onConflictDoUpdate({ target: account.id, set: { password: sql`excluded.password`, updatedAt: now } });

    const [perms] = await db.select({ id: permissions.id }).from(permissions).where(eq(permissions.ionID, DEMO_ID)).limit(1);
    if (perms) {
        await db.update(permissions).set({ canManageChallenges: true }).where(eq(permissions.id, perms.id));
    } else {
        await db.insert(permissions).values({ ionID: DEMO_ID, canManageChallenges: true });
    }

    await auth.api.signInEmail({ body: { email: DEMO_EMAIL, password: DEMO_PASSWORD }, headers: await headers() });
    redirect("/challenges");
}
