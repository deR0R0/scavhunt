import { headers } from "next/headers";
import ChallengeCard from "../components/challenge-card";
import ChallengeSection from "../components/challenge-section";
import { auth } from "../lib/auth";
import { redirect } from "next/navigation";
import { getChallenges } from "../lib/queries";
import { Suspense } from "react";
import ChallengeList from "../components/challenge-list";

export default async function Challenges() {
    
    return (
        <div className="flex flex-col">
            <h1 className="text-5xl ml-4 mt-5">Have fun solving puzzles! :)</h1>
            <div className="m-4 mt-10">
                <Suspense fallback={"Loading..."}>
                    <ChallengeList/>
                </Suspense>
            </div>
        </div>
    )
}