import { db } from "@/app/db";
import { categories, challenges, scavdle, scavdleWins, shortLinks, solves } from "@/app/db/schema";
import { and, asc, eq, ne } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { account, user } from "../db/auth-schema";
import { SolveEntry } from "../components/challenge-card";
import { ScavdleRoll } from "../scavdle/page";
import { pointsByPlace } from "./config";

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

// scavdle

function rankClasses(rolls: ScavdleRoll[]) {
    const bestByClass = new Map<string, ScavdleRoll>()
    for(const roll of rolls) {
        const best = bestByClass.get(roll.classOf)
        if(!best || roll.entropyPoints > best.entropyPoints) {
            bestByClass.set(roll.classOf, roll)
        }
    }
    return [...bestByClass.values()].sort((a, b) => b.entropyPoints - a.entropyPoints)
}

async function computeWinsForSplits(ignoreSplit: number) {
    const wonRows = await db.selectDistinct({ split: scavdleWins.split }).from(scavdleWins)
    const wonSplits = new Set(wonRows.map((r) => r.split))

    const splitRows = await db.selectDistinct({ split: scavdle.split }).from(scavdle).where(ne(scavdle.split, ignoreSplit))
    // find where splits don't have a win
    const missing = splitRows.map((r) => r.split).filter((s) => !wonSplits.has(s))

    // for each of the missing, compute the winner
    for(const split of missing) {
        const rolls = await db.select().from(scavdle).where(eq(scavdle.split, split)).orderBy(asc(scavdle.id))
        const ranked = rankClasses(rolls)
        if(ranked.length === 0) continue // none

        await db.insert(scavdleWins).values(
            ranked.map((roll, place) => ({
                personRolled: roll.personRolled,
                classOf: roll.classOf,
                entropyPoints: roll.entropyPoints,
                split,
                pointsEarned: pointsByPlace[place] ?? 0,
            }))
        )
    }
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
        timeRolled: scavdle.timeRolled,
        split: scavdle.split
    }).from(scavdle)
    return rows
}

export async function getScavdleRollsFromSplit(split: number) {
    "use cache"
    cacheTag("scavdleRolls") // use the same cache tag so i think this will update at the same time

    computeWinsForSplits(split)

    const rows = await db.select({
        id: scavdle.id,
        personRolled: scavdle.personRolled,
        classOf: scavdle.classOf,
        valueRolled: scavdle.valueRolled,
        entropyPoints: scavdle.entropyPoints,
        timeRolled: scavdle.timeRolled,
        split: scavdle.split
    }).from(scavdle).where(eq(scavdle.split, split))
    return rows
}

export type ScavdleWin = typeof scavdleWins.$inferSelect

export async function getScavdleWinPoints() {
    "use cache"
    cacheTag("scavdleRolls")

    const allWins: ScavdleWin[] = await db.select().from(scavdleWins)
    const sortedWins: Map<string, ScavdleWin[]> = new Map<string, ScavdleWin[]>();
    for(const win of allWins) {
        if(sortedWins.has(win.classOf)) {
            sortedWins.get(win.classOf)!.push(win)
        } else {
            sortedWins.set(win.classOf, [win])
        }
    }
    return sortedWins
}

export type ShortLink = {
    id: number,
    from: string,
    to: string,
}

export async function getAllShortLinks() {
    "use cache"
    cacheTag("shortLinks")

    const allLinks: ShortLink[] = await db.select().from(shortLinks)
    return allLinks
}

export async function getAllShortLinksKeyValue() {
    "use cache"
    cacheTag("shortLinks")

    const allLinks: ShortLink[] = await db.select().from(shortLinks)

    // parse so it's key:value for O(1) retrival for
    // the proxy
    const betterAllLinks: Record<string, string> = {}
    for(const link of allLinks) {
        if(!Object.hasOwn(betterAllLinks, link.from)) {
            betterAllLinks[link.from] = link.to
        }
    }

    return betterAllLinks
}