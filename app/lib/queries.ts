import { db } from "@/app/db";
import { categories, challenges, scavdle, solves } from "@/app/db/schema";
import { and, eq } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { account, user } from "../db/auth-schema";
import { SolveEntry } from "../components/challenge-card";

// note: this file is mostly for db queries or db-related stuff. not other stuff!

export async function getIonUsernameFromSession(userId: string) {
   const [row] = await db.select({ ionUsername: account.accountId }).from(account).where(and(eq(account.userId, userId), eq(account.providerId, "ion"))).limit(1) 
   return row.ionUsername
}

export async function getGradYearFromSession(userId: string) {
    const [row] = await db.select({ gradYear: user.gradYear }).from(user).where(eq(user.id, userId)).limit(1) 
    return row.gradYear
}

export async function getCachedChallenges(isAdmin: boolean) {
    "use cache"
    cacheTag("challenges")

    const allChallenges = await db.select({
        id: challenges.id,
        category: challenges.category,
        isHidden: challenges.isHidden,
        title: challenges.title,
        description: challenges.description,
        points: challenges.points,
        isDecreasing: challenges.isDecreasing,
        inputType: challenges.inputType,
        ...(isAdmin ? { answer: challenges.answer } : {}),
    }).from(challenges).where(isAdmin ? undefined : eq(challenges.isHidden, false))

    return { challenges: allChallenges, fetchedAt: Math.floor(Date.now() / 1000) }
}

export async function getChallenges(isAdmin: boolean = false) {
    const response = await getCachedChallenges(isAdmin)
    
    if(Math.floor(Date.now() / 1000) === response.fetchedAt) {
        console.log("[CACHE MISS] Fetching from database. Last fetched @ ", response.fetchedAt)
    } else {
        console.log("[CACHE HIT] Last fetched @ ", response.fetchedAt) 
    }
    
    return response.challenges
}

export async function getChallengeSolves() {
    "use cache"
    cacheTag("solves")

    const solveHistory: SolveEntry[] = await db.select().from(solves)
    const solvesByChallenge = new Map<number, SolveEntry[]>()
    for (const solve of solveHistory) {
        const list = solvesByChallenge.get(solve.challID) ?? []
        list.push(solve)
        solvesByChallenge.set(solve.challID, list)
    }
    return solvesByChallenge
}

export async function getChallengesWithSolves(admin: boolean = false) {
    const challs = await getChallenges(admin)
    const solvesByChallenge = await getChallengeSolves()

    return challs.map((c) => ({
        ...c,
        solves: solvesByChallenge.get(c.id) ?? [],
    }))
}

export async function getCategoryDescriptions() {
    "use cache"
    cacheTag("categories")

    const rows = await db.select({ name: categories.name, description: categories.description }).from(categories)
    return Object.fromEntries(rows.map((r) => [r.name, r.description])) as Record<string, string>
}

export async function getScavdleRolls() {
    "use cache"
    cacheTag("scavdleRolls")

    const rows = await db.select({
        id: scavdle.id,
        personRolled: scavdle.personRolled,
        classOf: scavdle.classOf,
        valueRolled: scavdle.valueRolled,
        entropyPoints: scavdle.entropyPoints,
        timeRolled: scavdle.timeRolled
    }).from(scavdle)
    return rows
}
