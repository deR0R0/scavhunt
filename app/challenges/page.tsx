import { ChallengeCardSkeleton } from "../components/challenge-card";
import { Suspense } from "react";
import ChallengeList from "../components/challenge-list";
import LeaderboardWidget from "../components/leaderboard-widget";

export default async function Challenges() {
    return (
        <div className="flex flex-col">
            <h1 className="text-5xl ml-4 mt-5">Have fun solving puzzles! :)</h1>
            <div className="m-4 mt-10">
                <h1 className="mb-1 text-2xl">Leaderboard</h1>
                <p className="mb-2 text-text-primary/30">Class of 2028 better be winning right now...</p>
                <Suspense fallback={<div className="w-[50%] h-40 bg-foreground rounded-xl animate-pulse"/>}>
                    <LeaderboardWidget/>
                </Suspense>
            </div>
            <div className="m-4 mt-5">
                <Suspense fallback={
                    <div className="flex flex-col">
                        <div className="h-8 w-40 bg-foreground rounded-md animate-pulse"/>
                        <div className="h-4 w-16 bg-foreground rounded mt-2 animate-pulse"/>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(336px,1fr))] gap-y-5 gap-x-3 mt-5">
                            {Array.from({ length: 6 }, (_, i) => <ChallengeCardSkeleton key={i}/>)}
                        </div>
                    </div>
                }>
                    <ChallengeList/>
                </Suspense>
            </div>
        </div>
    )
}