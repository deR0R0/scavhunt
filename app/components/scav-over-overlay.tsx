"use client";

import { ExclamationMark } from "lucide-react";
import { endDate, startDate } from "../lib/config";
import { Suspense } from "react";

export default function ScavoverOverlay() {
    return (
        <Suspense>
            <ScavoverOverlayActive/>
        </Suspense>
    )
}

function ScavoverOverlayActive() {
    const curr = Date.now()
    return (
        <>
        {
            (curr < startDate.getTime() || curr > endDate.getTime()) && <div className="absolute top-[95%] left-1/2 -translate-x-1/2 bg-highlight px-5 py-2 rounded-full flex">
                <ExclamationMark className="text-red-700" strokeWidth={3}/> 
                Scavhunt is over! Currently viewing in Archive Mode.
                <ExclamationMark className="text-red-700" strokeWidth={3}/>
            </div>
        }
        </>
    )
}