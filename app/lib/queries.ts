import { db } from "@/app/db";
import { challenges, permissions } from "@/app/db/schema";
import { and, eq } from "drizzle-orm";
import { account } from "../db/auth-schema";

export async function getIonUsernameFromSession(userId: string) {
    const [row] = await db.select({ ionUsername: account.accountId }).from(account).where(and(eq(account.userId, userId), eq(account.providerId, "ion"))).limit(1)
    return row.ionUsername
}

export async function getChallenges(showSolveHistory: boolean = true, isAdmin: boolean = false) {
    // return all challenges
    const allChallenges = await db.select({
        id: challenges.id,
        category: challenges.category,
        isHidden: challenges.isHidden,
        title: challenges.title,
        description: challenges.description,
        points: challenges.points,
        isDecreasing: challenges.isDecreasing,
        inputType: challenges.inputType,
        ...(showSolveHistory ? { solveHistory: challenges.solveHistory } : {}),
        ...(isAdmin ? { answer: challenges.answer } : {}),
    }).from(challenges).where(isAdmin ? undefined : eq(challenges.isHidden, false))

    return allChallenges
}