import { getChallengeSolves, getScavdleWinPoints } from "../lib/queries"

export default async function LeaderboardWidget() {
    // get solves AND scavdlestuff
    const solves = await getChallengeSolves()
    const scavdleRolls = await getScavdleWinPoints()
    
    // cauulcualte based on classOfs
    const points: Record<string, number> = {}

    solves.forEach((solveList) => {
        solveList.forEach((solve) => {
            if(Object.keys(points).includes(solve.classOf)) {
                points[solve.classOf] += solve.pointsEarned
            } else {
                points[solve.classOf] = solve.pointsEarned
            }
        })
    })

    Array.from(scavdleRolls.entries()).map(([classOf, rolls]) => {
        if(Object.keys(points).includes(classOf)) {
            for(const roll of rolls) {
                points[classOf] += roll.pointsEarned
            }
        } else {
            points[classOf] = 0
            for(const roll of rolls) {
                points[classOf] += roll.pointsEarned
            }
        }
    })

    const ranked = Object.entries(points).sort(([, a], [, b]) => b - a)
    const maxPoints = Math.max(...Object.values(points), 1)

    return (
        <div className="flex flex-col max-w-150 h-40 bg-foreground rounded-xl p-3 gap-y-1">
            {
                ranked.map(([classOf, points], i) => (
                    <div key={classOf} className="flex items-center gap-2">
                        <span className={`mx-1 w-10 shrink-0 ${i === 0 ? "text-[#FBBF24]" : (i === 1 ? "text-[#A3A3A3]" : (i === 2 ? "text-[#CD7F32]" : "text-gray-500"))}`}>{classOf}</span>
                        <div className="flex-1">
                            <div
                                className={`h-4 rounded bg-linear-to-r from-highlight from-0% via-highlight-light via-70% to-highlight to-100% bg-size-[200%_auto] ${i === 0 ? "animate-gradient-move-fast" : (i === 1 ? "animate-gradient-move-semifast" : (i === 2 ? "animate-gradient-move-semislow" : "animate-gradient-move-slow"))}`}
                                style={{ width: `${(points / maxPoints) * 100}%` }}
                            />
                        </div>
                        <span className="mx-2 shrink-0 text-right">{points}</span>
                    </div>
                ))
            }
        </div>
    )
}