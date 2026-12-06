'use client';

import GradientWaves, { GradientWavesHandle } from "@/components/GradientWaves"
import React, { useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"
import { toast } from "sonner";

export default function Scavdle() {
    const bg = useRef<GradientWavesHandle>(null)
    const [token, setToken] = useState<string | null>(null)
    const turnstileRef = useRef<TurnstileInstance | null>(null)

    const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    if(!TURNSTILE_SITE_KEY) {
        return (
            <p>Contact webmaster. Turnstile is not set up.</p>
        )
    }

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if(!token) return;

        const response = await fetch("/api/scavdle/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                turnstileToken: token,
            }),
        })


        turnstileRef.current?.reset();
        setToken(null)

        const data = await response.json()
        toast(data.message)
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
                    <h1 className="text-4xl">Definitely Not Rigged</h1>
                    <p className="text-text-primary/50">Wow, scavdle is so much fun</p>
                    <form className="my-auto" onSubmit={handleSubmit}>
                        <button onMouseEnter={() => { bg.current?.setSpeed(1)}} onMouseLeave={() => { bg.current?.setSpeed(0.4)}} className="text-3xl bg-white/10 backdrop-blur-sm p-5 rounded-xl mb-3">Generate Entropy</button>
                        <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onSuccess={(token) => setToken(token)} onExpire={() => setToken(null)}/>
                    </form>
                    <button onClick={() => {document.querySelector(".super-graphically-intensive-element-here")?.classList.add("hidden")}} className="mr-auto mt-auto">Turn Off Background</button>
                </div>
            </div>
        </div>
    )
}