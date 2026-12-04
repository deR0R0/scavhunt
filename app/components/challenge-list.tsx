import { headers } from "next/headers";
import { auth } from "../lib/auth";
import { getCategoryDescriptions, getChallenges, getChallengesWithSolves } from "../lib/queries"
import ChallengeCard from "./challenge-card";
import ChallengeSection from "./challenge-section";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default async function ChallengeList() {
    await connection()
    // yoink the challenges
    const challenges = await getChallengesWithSolves(false)
    const sortedChallenges = [...new Set(challenges.map((c) => c.category))]
    const categoryDescriptions = await getCategoryDescriptions()

    // get ze person signed in
    const session = await auth.api.getSession({ headers: await headers() })
    if(!session) redirect("/");

    return (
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
        </div>
    )
}