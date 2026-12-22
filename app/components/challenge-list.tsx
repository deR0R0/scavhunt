import { headers } from "next/headers";
import { auth } from "../lib/auth";
import { getCategoryDescriptions, getChallenges, getChallengesWithSolves, getIonUsernameFromSession } from "../lib/queries"
import ChallengeCard from "./challenge-card";
import ChallengeSection from "./challenge-section";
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
    const [perms] = await db.select({ canManageChallenges: permissions.canManageChallenges }).from(permissions).where(eq(permissions.ionID, await getIonUsernameFromSession(session.user.id)))

    // yoink the challenges
    const challenges = await getChallengesWithSolves(false)
    const sortedChallenges = [...new Set(challenges.map((c) => c.category))]
    const categoryDescriptions = await getCategoryDescriptions()

    return (
        <>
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