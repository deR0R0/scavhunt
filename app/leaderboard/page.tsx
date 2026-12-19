import LeaderboardLargeChart from "../components/leaderboard/large-chart";
import { getChallengeSolves, getScavdleWinPoints } from "../lib/queries";

export default async function Leaderboard() {
    const solves = await getChallengeSolves()
    const scavdleRolls = await getScavdleWinPoints()

    return (
        <div className="flex flex-col flex-1 p-5">
            <div className="flex flex-col w-[85%] h-[85%]">
                <h1 className="mb-1 text-3xl">Current Leaderboard</h1>
                <p className="mb-3 text-text-primary/30">May be delayed by a few minutes</p>
                <LeaderboardLargeChart challengeSolves={solves} scavdleWins={scavdleRolls}/>
            </div>
        </div>
    )
}