import { getChallenges } from "../lib/queries"
import ChallengeCard from "./challenge-card";
import ChallengeSection from "./challenge-section";

export default async function ChallengeList() {
    // yoink the challenges
    const challenges = await getChallenges(true, false)
    const sortedChallenges = [...new Set(challenges.map((c) => c.category))]

    return (
        <div className="flex flex-col gap-y-10">
        {
            sortedChallenges.map((category) => (
                <ChallengeSection key={category} title={category} flavorText="haha">
                    {challenges
                        .filter((c) => c.category === category)
                        .map((c) => (
                            <ChallengeCard key={c.id} id={c.id} title={c.title} description={c.description} points={c.points} isDecreasing={c.isDecreasing} solveHistory={c.solveHistory} />
                        ))}
                </ChallengeSection>
            ))
        }
        </div>
    )
}