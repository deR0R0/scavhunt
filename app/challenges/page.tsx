import { headers } from "next/headers";
import ChallengeCard from "../components/challenge-card";
import ChallengeSection from "../components/challenge-section";
import { auth } from "../lib/auth";
import { redirect } from "next/navigation";

export default async function Challenges() {
    return (
        <div className="flex flex-col">
            <h1 className="text-5xl ml-4 mt-5">Have fun solving puzzles! :)</h1>
            <div className="m-4 mt-10">
                <ChallengeSection title="Unsolvable" flavorText="These challenges are unsolvable. Don't even try.">
                    <ChallengeCard id={1} isSolved={true} title="Test1" description="test test" points={500} isDecreasing={false} solveHistory={[{classOf: "2028", points: 500},{classOf: "2027", points: 300}, {classOf: "2024", points: 100}]}/>
                    <ChallengeCard id={2} isSolved={false} title="Test2" description="test test" points={500} isDecreasing={false} solveHistory={[{classOf: "2028", points: 500},{classOf: "2027", points: 300}, {classOf: "2024", points: 100}]}/>
                    <ChallengeCard id={3} isSolved={false} title="Test3" description="test test" points={500} isDecreasing={false} solveHistory={[{classOf: "2028", points: 500},{classOf: "2027", points: 300}, {classOf: "2024", points: 100}]}/>
                    <ChallengeCard id={4} isSolved={false} title="Test4" description="test test" points={500} isDecreasing={false} solveHistory={[{classOf: "2028", points: 500},{classOf: "2027", points: 300}, {classOf: "2024", points: 100}]}/>
                    <ChallengeCard id={5} isSolved={false} title="Test5" description="test test" points={500} isDecreasing={false} solveHistory={[{classOf: "2028", points: 500},{classOf: "2027", points: 300}, {classOf: "2024", points: 100}]}/>
                    <ChallengeCard id={6} isSolved={false} title="Test6" description="test test" points={500} isDecreasing={false} solveHistory={[{classOf: "2028", points: 500},{classOf: "2027", points: 300}, {classOf: "2024", points: 100}]}/>
                </ChallengeSection>
            </div>
        </div>
    )
}