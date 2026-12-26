import { Suspense } from "react";
import { connection } from "next/server";
import GradientWaves from "@/components/GradientWaves";
import ScavdleRollingComponent from "../components/scavdle/rolling-component";
import { getIonUsernameFromSession, getScavdleRolls } from "../lib/queries";
import { auth } from "../lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { startDate, endDate, scavdleRollTimeSplits, scavdleEnabled } from "../lib/config";
import { toast } from "sonner";

export type ScavdleRoll = {
    id: number;
    personRolled: string;
    classOf: string;
    valueRolled: number;
    entropyPoints: number;
    timeRolled: string;
}

export default function Scavdle() {
    if(!scavdleEnabled) {
        redirect("/challenges")
    }
    return (
        <div className="flex flex-col w-screen h-[90vh]">
            <div className="flex flex-col m-5 flex-1 bg-foreground rounded-xl relative">
                <GradientWaves
                    dpr={0.1}
                    horizonColor="#5227FF"
                    waveColor="#FF9FFC"
                    crestColor="#FFFFFF"
                    speed={0.4}
                    amplitude={0.45}
                    relief={1}
                    lightAngle={120}
                    mouseInteraction={false}
                    swellOnClick={false}
                    lightMode={false}
                    waveScale={0.6}
                    waveRatio={0.9}
                    swell={35}
                    turbulence={8}
                    tilt={50}
                    zoom={1}
                    height={5.5}
                    fogDepth={15}
                    sheen={0}
                    brightness={1}
                    opacity={1}
                    grain={0}
                    quality="low"
                    intro={true}
                    parallaxStrength={0}
                    paused={false}
                    style={{
                        position: "absolute",
                        inset: 0,
                    }}
                    className="super-graphically-intensive-element-here rounded-xl"
                />
                <div className="relative z-10 flex-1 flex flex-col p-5">
                    <Suspense fallback={null}>
                        <ActiveScavdleContent />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}

async function ActiveScavdleContent() {
    await connection();
    const session = await auth.api.getSession({ headers: await headers() })
    if(!session) {
        return redirect("/")
    }
    const currUserIon = await getIonUsernameFromSession(session?.user.id)
    const scavdleRolls = await getScavdleRolls();

    const curr = new Date();
    let isWithinDate = curr >= startDate && curr < endDate;

    // parse the scavdleRolls for only this "split"
    // we need to do this to determine which splits belong to what

    // get the difference between start and current.
    const startUnix = Math.floor(startDate.getTime() / 1000)
    const diff = Math.floor(curr.getTime() / 1000) - startUnix
    // then, we need to get the current "split"
    const split = Math.floor(diff / (scavdleRollTimeSplits * 60))

    // now we can actually split the scavdle rolls by the current split
    const rollsWithinLimit: ScavdleRoll[] = scavdleRolls.filter((roll) => roll.split === split)
    // then, we want to find the top "victors" of each classOf
    const classOfVictors: Map<string, ScavdleRoll> = new Map<string, ScavdleRoll>()
    // see if we have already solved the challenge
    let solved = false;
    let solvedRoll = null;
    
    rollsWithinLimit.forEach((roll) => {
        // if within time, find the victors. reduced additional computation
        if(classOfVictors.has(roll.classOf)) {
            // fucking typescript bullshit with the !. of course it's gonna have it. i literally checked.
            if(classOfVictors.get(roll.classOf)!.entropyPoints < roll.entropyPoints) {
                classOfVictors.set(roll.classOf, roll)
            }
        } else {
            classOfVictors.set(roll.classOf, roll)
        }
        // check us
        if(roll.personRolled === currUserIon) {
            solved = true;
            solvedRoll = roll
        }
    })

    // sort classOfVictors
    const sortedVictors = new Map<string, ScavdleRoll>([...classOfVictors.entries()].sort(
        ([, a], [, b]) => b.entropyPoints - a.entropyPoints
    ))

    if (!isWithinDate) {
        return (
            <>
                <h1 className="text-4xl">Scavdle is Over! Thanks for Playing</h1>
            </>
        )
    }

    return (
        <>
            <ScavdleRollingComponent scavdleRolls={sortedVictors} hasDoneRoll={solved} prevRoll={solvedRoll} />
        </>
    );
}
