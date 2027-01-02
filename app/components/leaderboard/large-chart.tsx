"use client"

import { endDate, scavdleRollTimeSplits, startDate } from "@/app/lib/config"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { SolveEntry } from "../challenge-card"
import { ScavdleWin } from "@/app/lib/queries"
import { Suspense, useEffect, useMemo, useState } from "react"

// the final output of this function should be something like:
/*
const data = [
    { time: unix_time_ms, class1: value, class2: value }
]
*/
type ChartRow = {
    time: number
} & Record<string, number>

// every class with points, from challenges OR scavdle
function getClasses(challSolves: SolveEntry[], scavdleWins: Map<string, ScavdleWin[]>) {
    return [...new Set([...challSolves.map((solve) => solve.classOf), ...scavdleWins.keys()])].sort()
}

type PointEvent = { time: number; classOf: string; points: number}
function createChartFriendlyData(challSolves: SolveEntry[], scavdleWins: Map<string, ScavdleWin[]>, endUnixTime: number | null) {
    const data = []
    // first, we need to determine the start timestamp
    // and the current. the origin for x would be start and end would be 
    // current time
    const startUnixTime = startDate.getTime()

    // figure out all classes
    const allClassOfs = getClasses(challSolves, scavdleWins)

    // append the start time - anchor the graph at the start of scavhunt
    const startDataPoint: ChartRow = {
        time: startUnixTime
    }
    for(const co of allClassOfs) {
        startDataPoint[co] = 0
    }
    data.push(startDataPoint)

    // flatten both wins into one timeline
    const events: PointEvent[] = []
    for(const solve of challSolves) {
        events.push({time: Number(solve.timeSolved) * 1000, classOf: solve.classOf, points: solve.pointsEarned})
    }
    for(const wins of scavdleWins.values()) {
        for(const win of wins) {
            events.push({ time: startUnixTime + win.split * scavdleRollTimeSplits * 60 * 1000, classOf: win.classOf, points: win.pointsEarned })
        }
    }

    // sort the events by the time
    events.sort((a, b) => a.time - b.time)

    // create a temp points tracker for each event and add
    const totals = new Map<string, number>()
    for(const event of events) {
        totals.set(event.classOf, 0)
    }

    // "snapshot" function to add a nwe chartrow to data
    const snapshot = (time: number): ChartRow => {
        const row: ChartRow = { time} 
        for(const [co, points] of totals) {
            row[co] = points
        }
        return row
    }

    for(const event of events) {
        totals.set(event.classOf, totals.get(event.classOf)! + event.points)
        const row = snapshot(event.time)
        // check for a duplicate in the previous element
        // if we find one, use the current one (updated)
        if(data[data.length - 1].time === event.time) {
            data[data.length - 1] = row
        } else {
            data.push(row)
        }
    }
    if(endUnixTime !== null) {
        data.push(snapshot(endUnixTime))
    }
    return data
}

function getChartConfig(classes: string[]) {
    const chartConfig: ChartConfig = {} satisfies ChartConfig
    classes.forEach((co, i) => {
        chartConfig[co] = { label: `Class of ${co}`, color: `var(--graph-color-${(i%4)+1})`}
    })
    return chartConfig
}

type LeaderboardLargeChartProps = {
    challengeSolves: Map<number, SolveEntry[]>,
    scavdleWins: Map<string, ScavdleWin[]>,
}

export default function LeaderboardLargeChart({ challengeSolves, scavdleWins }: LeaderboardLargeChartProps) {
    const [now, setNow] = useState<number | null>(null)
    
    useEffect(() => {
        setNow(Math.min(Date.now(), endDate.getTime())) // stop the graph when scav ends
    }, [])
    
    const allSolves = useMemo(() => Array.from(challengeSolves.values()).flat(), [challengeSolves])
    const classes = getClasses(allSolves, scavdleWins)
    const chartConfig = getChartConfig(classes)
    const chartData = useMemo(() => createChartFriendlyData(allSolves, scavdleWins, now), [allSolves, scavdleWins, now])
    const graphColor = (i: number) => `var(--graph-color-${(i%4)+1})`

    const hour = 60 * 60 * 1000
    const ticks: number[] = []
    const first = chartData[0].time
    const last = chartData[chartData.length-1].time
    for (let t = Math.ceil(first / hour) * hour; t <= last; t += 5 * hour) ticks.push(t)

    return (
        <Suspense fallback={<span>Loading...</span>}>
            <ChartContainer config={chartConfig} className="min-h-50 w-full">
                <AreaChart data={chartData}>
                    <defs>
                        {
                            classes.map((_, i) => (
                                <linearGradient key={i} id={`fill-c${i}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={graphColor(i)} stopOpacity={0.8} />
                                    <stop offset="95%" stopColor={graphColor(i)} stopOpacity={0.3} />
                                </linearGradient>
                            ))
                        }
                    </defs>

                    <CartesianGrid vertical={false}/>
                    <XAxis
                        dataKey="time"
                        type="number"
                        scale="time"
                        domain={["dataMin", "dataMax"]}
                        ticks={ticks}
                        tick={{ fill: "var(--text-primary)"}}
                        tickFormatter={(value) => new Date(value).toLocaleTimeString("en-US", { weekday: "short", hour: "numeric" })}
                    />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--text-primary)"}} width={44}/>
                    <ChartTooltip
                        cursor={false}
                        content={
                            <ChartTooltipContent
                                className="bg-foreground border-none"
                                labelFormatter={(_, payload) => {
                                    const time = payload?.[0]?.payload?.time
                                    if (typeof time !== "number") return null
                                    return new Date(time).toLocaleString("en-US", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    })
                                }}
                            />
                        }
                    />
                    <ChartLegend content={<ChartLegendContent/>}/>
                    {
                        classes.map((co, i) => (
                            <Area
                                key={co}
                                dataKey={co}
                                type="stepAfter"
                                fill={`url(#fill-c${i})`}
                                fillOpacity={0.4}
                                stroke={graphColor(i)}
                                isAnimationActive={false}
                            />
                        ))
                    }
                </AreaChart>
            </ChartContainer>
        </Suspense>
    )
}


