"use client";

import { GradientWavesHandle } from "@/components/GradientWaves";
import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";
import { createTimeline, easings, stagger } from "animejs";
import React, { Ref, RefObject, useEffect, useRef, useState } from "react";
import { ScavdleRoll } from "@/app/scavdle/page";
import { useRouter } from "next/navigation";

// u can change these values to fine tune the animation stuff
// just wanted to make it easier. (whoever the webmaster is)
const SPIN_MS = 1000;
const STAGGER_MS = 1000;
const TICK_MS = 10;
const NO_GLOW = "0 0 0px rgba(255,255,255,0)";
const GLOW = "0 0 24px rgba(255,255,255,1)";

function randomDigit1To9(): string {
    return String(Math.floor(Math.random() * 9) + 1);
}

type RollingComponentProps = {
    scavdleRolls: Map<string, ScavdleRoll>
    hasDoneRoll: boolean,
    prevRoll: ScavdleRoll | undefined | null,
}

export default function ScavdleRollingComponent({ scavdleRolls, hasDoneRoll, prevRoll }: RollingComponentProps) {
    const router = useRouter();

    const preContainerRef = useRef<HTMLDivElement>(null);
    const afterContainerRef = useRef<HTMLDivElement>(null);
    const leaderboardRef = useRef<HTMLDivElement>(null);
    const digitsRef = useRef<HTMLDivElement>(null);

    const [roll, setRoll] = useState<{ digits: string[]; entropy: number } | null>(() =>
        hasDoneRoll && prevRoll?.entropyPoints != null
            ? {
                digits: String(prevRoll.valueRolled).replace(/\D/g, "").split(""),
                entropy: prevRoll.entropyPoints,
            }
            : null
    );
    const [isRevealing, setIsRevealing] = useState(false);
    const [startedWithRoll] = useState(hasDoneRoll);

    const [token, setToken] = useState<string | null>(null);
    const turnstileRef = useRef<TurnstileInstance | null>(null);

    const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

    useEffect(() => {
        if (startedWithRoll) return;

        const preEl = preContainerRef.current;
        const afterEl = afterContainerRef.current;
        const leaderboardEl = leaderboardRef.current;
        const digitsEl = digitsRef.current;
        if (!roll || !preEl || !afterEl || !digitsEl || !leaderboardEl) return;

        const tl = createTimeline();

        tl.add(preEl, { opacity: 0, duration: 500, delay: 1000 })
            .set(preEl, { display: "none" })
            .set(afterEl, { display: "flex" })
            .add(afterEl, { opacity: [0, 1], duration: 200 })
            .label("spin");

        Array.from(digitsEl.children as HTMLCollectionOf<HTMLElement>).forEach((el, i) => {
            const lockAt = SPIN_MS + i * STAGGER_MS;
            let lastTick = -1;

            tl.add({
                duration: lockAt,
                onUpdate: (timer) => {
                    const tick = Math.floor(timer.currentTime / TICK_MS);
                    if (tick === lastTick) return;
                    lastTick = tick;
                    el.textContent = randomDigit1To9();
                },
                onComplete: () => { el.textContent = roll.digits[i]; },
            }, "spin");

            tl.add(el, {
                y: [0, 8],
                textShadow: [NO_GLOW, GLOW, NO_GLOW],
                duration: 400,
            }, `spin+=${lockAt}`);
        });

        tl.call(() => {
            setIsRevealing(false); // make sure this is false, not true
        });

        tl.add(leaderboardEl, {
            display: "flex",
            duration: 1
        })

        tl.add(".small-leaderboard-widget", {
            x: [250, 0],
            opacity: [0, 1],
            duration: 500,
            ease: easings.spring({ bounce: .35 })
        }, stagger(500))

        // after doing all these animations, force the browser
        // to rerender/fetch updated leaderboards
        tl.call(() => {
            router.refresh()
        })

        return () => { tl.revert(); };
    }, [roll, startedWithRoll]);

    if (!TURNSTILE_SITE_KEY) {
        return <p>Contact webmaster. Turnstile is not set up.</p>;
    }

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!token) return;

        const response = await fetch("/api/scavdle/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                turnstileToken: token,
            }),
        });

        turnstileRef.current?.reset();
        setToken(null);

        const data = await response.json();
        const digits = String(data.number).replace(/\D/g, "").split("");
        if (digits.length === 0) return;

        setRoll({ digits, entropy: data.points });
        setIsRevealing(true);
    }

    return (
        <>
        <div style={{ display: `${hasDoneRoll ? "none" : "flex"}`}} ref={preContainerRef} className="relative flex flex-col flex-1">
            <h1 className="text-4xl">Definitely Not Rigged</h1>
            <p className="text-text-primary/50">Wow, scavdle is so much fun</p>
            <form className="m-auto" onSubmit={handleSubmit}>
                <button className="text-3xl bg-white/10 backdrop-blur-sm p-5 rounded-xl mb-3">
                    Generate Entropy
                </button>
                <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onSuccess={(token) => setToken(token)} onExpire={() => setToken(null)}/>
            </form>
            <button onClick={() => { document.querySelector(".super-graphically-intensive-element-here")?.classList.add("hidden") }} className="mr-auto mt-auto">
                Turn Off Background
            </button>
        </div>
        <div style={{ display: `${hasDoneRoll ? "flex" : "none"}`}} ref={afterContainerRef} className="flex-1 flex-row gap-3">
            <div className="flex flex-col items-center justify-center flex-1">
                <div ref={digitsRef} className="flex items-center justify-center gap-1 text-6xl font-bold">
                    {
                        roll?.digits.map((digit, i) => (
                            <span key={i} className="inline-block min-w-[1ch] text-center">
                                {startedWithRoll ? digit : "1"}
                            </span>
                        ))
                    }
                </div>
                {
                    roll && (
                        <p className="text-sm text-text-primary/60 mt-3">
                            {isRevealing ? "Randomizing Rolling Entropy..." : `Entropy: ${roll.entropy}`}
                        </p>
                    )
                }
            </div>
        </div>
        <div style={{ display: `${hasDoneRoll ? "flex" : "none"}`}} ref={leaderboardRef} className="flex-col gap-y-5 absolute right-0 px-5 overflow-x-hidden">
            {
                Array.from(scavdleRolls, ([classOf, roll]) => (
                    <div key={classOf} className="small-leaderboard-widget flex flex-row bg-highlight/10 backdrop-blur-sm px-5 py-3 rounded-xl text-3xl w-72">
                        <p className="my-auto">{classOf}</p>
                        <p className="ml-auto text-xl my-auto bg-highlight px-3 py-1 rounded-xl">{roll.entropyPoints} EP</p>
                    </div>
                ))
            }
        </div>
        </>
    )
}