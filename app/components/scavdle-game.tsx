'use client';

import GradientWaves, { GradientWavesHandle } from "@/components/GradientWaves";
import React, { useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { createTimeline, easings } from "animejs";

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

export default function Scavdle() {
    const bg = useRef<GradientWavesHandle>(null);
    const preContainerRef = useRef<HTMLDivElement>(null);
    const afterContainerRef = useRef<HTMLDivElement>(null);
    const digitsRef = useRef<HTMLDivElement>(null);
    const leaderboardRef = useRef<HTMLDivElement>(null);

    const [roll, setRoll] = useState<{ digits: string[]; entropy: number } | null>(null);
    const [isRevealing, setIsRevealing] = useState(false);

    const [token, setToken] = useState<string | null>(null);
    const turnstileRef = useRef<TurnstileInstance | null>(null);

    const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

    useEffect(() => {
        const preEl = preContainerRef.current;
        const afterEl = afterContainerRef.current;
        const digitsEl = digitsRef.current;
        const leaderboardEl = leaderboardRef.current;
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
            width: "500px",
            ease: easings.spring({bounce: .25}),
            delay: 1700,
            duration: 1000
        })

        return () => { tl.revert(); };
    }, [roll]);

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
        <div className="flex flex-col w-screen h-[90vh]">
            <div className="flex flex-col m-5 flex-1 bg-foreground rounded-xl relative">
                <GradientWaves
                    ref={bg}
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
                    intro={false}
                    parallaxStrength={0}
                    paused={false}
                    style={{
                        position: "absolute",
                        inset: 0,
                    }}
                    className="super-graphically-intensive-element-here rounded-xl"
                />
                <div className="relative z-10 flex-1 flex flex-col p-5">
                    <div ref={preContainerRef} className="relative flex flex-col flex-1">
                        <h1 className="text-4xl">Definitely Not Rigged</h1>
                        <p className="text-text-primary/50">Wow, scavdle is so much fun</p>
                        <form className="m-auto" onSubmit={handleSubmit}>
                            <button onMouseEnter={() => { bg.current?.setSpeed(1); }} onMouseLeave={() => { bg.current?.setSpeed(0.4); }} className="text-3xl bg-white/10 backdrop-blur-sm p-5 rounded-xl mb-3">
                                Generate Entropy
                            </button>
                            <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onSuccess={(token) => setToken(token)} onExpire={() => setToken(null)}/>
                        </form>
                        <button onClick={() => { document.querySelector(".super-graphically-intensive-element-here")?.classList.add("hidden") }} className="mr-auto mt-auto">
                            Turn Off Background
                        </button>
                    </div>
                    <div style={{ display: "none" }} ref={afterContainerRef} className="flex-1 flex-row gap-3">
                        <div className="flex flex-col items-center justify-center flex-1">
                            <div ref={digitsRef} className="flex items-center justify-center gap-1 text-6xl font-bold">
                                {
                                    roll?.digits.map((_, i) => (
                                        <span key={i} className="inline-block min-w-[1ch] text-center">
                                            1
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
                        <div ref={leaderboardRef} style={{width: "0px"}} className="flex flex-col">
                            <div className="flex flex-col flex-1 backdrop-blur-xl rounded-xl bg-text-primary/10 p-5">
                                <h1 className="text-xl">Leaderboard</h1>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}