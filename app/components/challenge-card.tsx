'use client';

import confetti from "@hiseb/confetti";
import { Check, Send, TrendingDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { endDate, linkProtection, startDate } from "../lib/config";
import { getFingerprint } from "../lib/fingerprint";

/*
notes:
- used to not include solve history but now i am.
- other input types is not here yet.
*/
export interface SolveEntry {
    id: number,
    challID: number,
    personSolved: string, // ion id: 2028rzhao1
    classOf: string, // class of that solved, like 2028
    pointsEarned: number,
    timeSolved: string, // unix time
}

interface ChallengeCardProps {
    id: number; // id to identify which challenge in the database.
    title: string;
    points: number;
    isDecreasing: boolean;
    description: string;
    solveHistory: SolveEntry[];
    isSolved: boolean;
    isLocked: boolean; // locked for ban evasion, so they can't submit
}

// for description for links to become "links"
const URL_REGEX = /(https?:\/\/[^\s<>"]*[^\s<>".,!?;:)\]'])/g;

function linkWorks(url: string) {
    if(URL.canParse(url)) {
        return true;
    } else {
        return false;
    }
}

export default function ChallengeCard({ id, title, points, isDecreasing, description, solveHistory, isSolved: initialIsSolved, isLocked }: ChallengeCardProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    // answer tracking
    const router = useRouter()
    const [isSolved, setIsSolved] = useState(initialIsSolved);

    const now = Date.now()

    const submitSolution = async () => {
        let userAnswer = inputRef.current?.value
        if(!userAnswer) {
            return;
        }
        try {
            const res = await fetch(`/api/challenge/submit`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ challengeID: id, answer: userAnswer, fingerprint: await getFingerprint() })
            })

            if(!res.ok && res.status !== 403) {
                return;
            }

            const data = await res.json()
            toast(data.message)
            if(data.correct) {
                confetti()
                setIsSolved(true)
                router.refresh()
            }
        } catch (err) {
            console.error("oops, error from server ", err)
        }
    }
    
    // split the description based on IF there is a link
    const descParts = description.split(URL_REGEX)

    function handleRedirectLink(event: React.MouseEvent<HTMLAnchorElement>) {
        event.preventDefault()
        const url = event.currentTarget.href

        if(!linkProtection || window.confirm(`You're leaving the site to go to ${url}. Are you sure?`)) {
            window.open(url, "_blank", "noopener,noreferrer")
        }
    }

    return (
        <div className={`@container w-full flex flex-col ${!isSolved ? "bg-foreground" : "bg-lighter-foreground"} max-w-90 md:min-h-90 min-h-20 md:mx-0 mx-auto rounded-lg p-3 drop-shadow-[0px_0px_15px_var(${!isSolved ? "--foreground-color" : "--lighter-foreground-color"})]`}>
            <div className="challenge-card-header flex flex-row items-start justify-between gap-3">
                <h2 className="min-w-0 text-[clamp(1.25rem,6.5cqi,1.875rem)] wrap-break-word">{title}</h2>
                <div className="text-2xl bg-highlight drop-shadow-[0px_0px_5px_var(--highlight-color)] px-3 py-1 rounded-xl shrink-0 flex flex-row gap-2 items-center">
                    {
                        isDecreasing && <TrendingDown/>
                    }
                    <span>{isDecreasing ? points*(1-(0.1 * solveHistory.length)) : points}</span>
                </div>
            </div>
            <span className="text-sm text-text-primary/50 mt-2 wrap-anywhere">
                {
                    descParts.map((part, i) =>
                        i % 2 === 1 && linkWorks(part) ? (
                            <a key={i} onClick={handleRedirectLink} className="underline" href={part} target="_blank" rel="noopener noreferrer">
                                {part}
                            </a>
                        ) : (
                            part
                        )
                    )
                }
            </span>
            <div className="bg-lighter-foreground w-full h-px my-5"/>
            <div className="flex flex-col mb-8">
                <span className="text-text-primary/50">
                    {
                        solveHistory.length === 0 ? "No Solves - you should be the first!" : solveHistory.length >= 4 ? "Fully Solved" : `${solveHistory.length} Solves`
                    }
                </span>
                <div className="md:flex hidden flex-col gap-3 mt-3">
                {
                    solveHistory.slice(0,3).sort((a, b) => Number(a.timeSolved) - Number(b.timeSolved)).map(({id, challID, personSolved, classOf, pointsEarned, timeSolved}, index) => (
                        <div className="flex flex-row" key={classOf}>
                            <div className="flex w-10 h-5">
                                <span className={`ml-auto text-${index === 0 ? "[#FBBF24]" : (index === 1 ? "[#A3A3A3]" : index === 2 ? "[#CD7F32]" : "gray-500")}`}>
                                    {index+1}{index === 0 ? "st" : (index === 1 ? "nd" : index === 2 ? "rd" : "th")}
                                </span>
                            </div>
                            <span className="ml-5 text-lg">Class Of {classOf}</span>
                            <span className={`ml-auto ${!isSolved ? "bg-lighter-foreground" : "bg-foreground"} px-2 py-1 rounded-lg`}>{pointsEarned}</span>
                        </div>
                    ))
                }
                </div>
            </div>
            <div className="mt-auto mb-2 flex flex-row items-center gap-2 h-8">
                {
                    (now > startDate.getTime() && now < endDate.getTime()) && (isSolved || !isLocked) && (
                        (!isSolved) ? (
                            <>
                                <input ref={inputRef} onKeyDown={(e) => { if(e.key === "Enter" && !e.repeat) submitSolution()}} className="w-full bg-lighter-foreground rounded-md h-8 outline-0 pl-2 placeholder-text-primary/20" placeholder="type ur answer here" type="text"/>
                                <button onClick={submitSolution} className="hover:shadow-[inset_0px_0px_10px_var(--color-highlight)] w-10 h-10 p-2 transition-shadow rounded-xl duration-300">
                                    <Send className="w-6 h-6"/>
                                </button>
                            </>
                        ) : (
                            <>
                                <Check/>
                                <span>Solved. Good work!</span>
                            </>
                        )
                    )
                } 
            </div>
        </div>
    )
}

export function ChallengeCardSkeleton() {
    return (
        <div className="w-full flex flex-col bg-foreground max-w-90 min-h-90 rounded-lg p-3 drop-shadow-[0px_0px_15px_var(--foreground-color)] animate-pulse">
            <div className="flex flex-row items-start justify-between gap-3">
                <div className="h-8 w-2/3 bg-lighter-foreground rounded-md"/>
                <div className="h-9 w-16 bg-lighter-foreground rounded-xl shrink-0"/>
            </div>
            <div className="flex flex-col gap-2 mt-3">
                <div className="h-3 w-full bg-lighter-foreground rounded"/>
                <div className="h-3 w-4/5 bg-lighter-foreground rounded"/>
            </div>
            <div className="bg-lighter-foreground w-full h-px my-5"/>
            <div className="flex flex-col gap-3 mb-8">
                <div className="h-4 w-24 bg-lighter-foreground rounded"/>
                {[0, 1, 2].map((i) => (
                    <div key={i} className="h-6 w-full bg-lighter-foreground rounded-md"/>
                ))}
            </div>
            <div className="mt-auto mb-2 flex flex-row items-center gap-2 h-8">
                <div className="h-8 w-full bg-lighter-foreground rounded-md"/>
                <div className="h-8 w-10 bg-lighter-foreground rounded-xl shrink-0"/>
            </div>
        </div>
    )
}