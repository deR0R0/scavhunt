import { headers } from "next/headers";
import { auth } from "../lib/auth";
import { getCategoryDescriptions, getChallenges, getChallengesWithSolves, getIonUsernameFromSession } from "../lib/queries"
import ChallengeCard from "./challenge-card";
import ChallengeSection from "./challenge-section";
import DeviceCheck from "./device-check";
import { isDeviceLocked, LOCKED_MESSAGE } from "../lib/devices";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "../db";
import { permissions } from "../db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { ShieldUserIcon } from "lucide-react";

export default async function ChallengeList() {
    await connection()
    // get ze person signed in
    const session = await auth.api.getSession({ headers: await headers() })
    if(!session) redirect("/");

    // get permissions
    const ionID = await getIonUsernameFromSession(session.user.id)
    const [perms] = await db.select({ canManageChallenges: permissions.canManageChallenges, canSolveChallenges: permissions.canSolveChallenges }).from(permissions).where(eq(permissions.ionID, ionID))

    // check if they're locked for ban evasion
    const isAdmin = perms?.canManageChallenges && perms.canSolveChallenges
    const isLocked = !isAdmin && await isDeviceLocked(ionID)

    // yoink the challenges
    const challenges = await getChallengesWithSolves(false)
    const sortedChallenges = [...new Set(challenges.map((c) => c.category))]
    const categoryDescriptions = await getCategoryDescriptions()

    return (
        <>
            <DeviceCheck isLocked={isLocked}/>
            {
                isLocked && <p role="alert" className="p-4 mb-5 w-fit bg-foreground border-3 border-red-700 rounded-xl text-xl">{LOCKED_MESSAGE}</p>
            }
            {
                perms && perms.canManageChallenges && <Link href={"/admin"} className="flex flex-row p-3 w-fit bg-foreground mb-5 rounded-xl hover:bg-lighter-foreground gap-2 text-xl"><ShieldUserIcon size={30}/>Admin Page</Link>
            }
            <div className="flex flex-col gap-y-10">
            {
                sortedChallenges.map((category) => (
                    <ChallengeSection key={category} title={category} flavorText={categoryDescriptions[category] ?? ""}>
                        {challenges
                            .filter((c) => c.category === category)
                            .map((c) => (
                                <ChallengeCard
                                    key={c.id}
                                    id={c.id}
                                    title={c.title}
                                    description={c.description}
                                    isSolved={c.solves.some((solve) => solve.classOf == String(session.user.gradYear))}
                                    isLocked={isLocked}
                                    points={c.points}
                                    isDecreasing={c.isDecreasing}
                                    solveHistory={c.solves} 
                                />
                            ))}
                    </ChallengeSection>
                ))
            }
            {
                sortedChallenges.length === 0 && (
                    <>
                        <h1 className="text-2xl">Nothing is Here...</h1>
                        <p className="text-text-primary/30">It's quiet... too quiet.</p>
                    </>
                )
            }
            </div>
        </>
    )
}