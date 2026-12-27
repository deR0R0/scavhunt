'use client';

import GhostFibers from "@/components/GhostFibers";
import SigninButton from "./auth/signin-button";
import GuestSignin from "./auth/guest-signin";
import { useEffect, useState } from "react";
import { startDate } from "../lib/config";
import SplitFlapText from "@/components/SplitFlapText";

export default function HomeClient({ isAdmin }: { isAdmin: boolean }) {
  return (
    <div className="flex flex-col w-fit m-auto">
      <div className="absolute inset-0">
        <GhostFibers mouseInteraction={false} />
      </div>
      <HomeActiveContent />
      {isAdmin && (
        <div className="absolute top-15 left-0">
          <SigninButton />
          <GuestSignin />
        </div>
      )}
    </div>
  );
}

function calculateTimeLeft() {
  const diff = new Date(startDate).getTime() - Date.now();
  if (diff <= 0) {
    return "REFRESHPAGE";
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / 1000 / 60) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function HomeActiveContent() {
  const [timeStr, setTimeStr] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const remaining = calculateTimeLeft();
      setTimeStr(remaining);
      return remaining === "REFRESHPAGE";
    };

    if (update()) return;

    const interval = setInterval(() => {
      if (update()) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (timeStr === null) return null;

  const isWaiting = timeStr !== "REFRESHPAGE";

  return (
    <div className="z-10 bg-foreground/30 backdrop-blur-lg p-10 rounded-xl">
      <h1 className="text-3xl">
        {isWaiting ? "Scavhunt is Loading.." : "Are you Ready?"}
      </h1>
      <p className="text-text-primary/30 mb-3">
        {isWaiting ? "Be patient..." : "Time for some fun"}
      </p>
      {isWaiting ? (
        <SplitFlapText
          padTo={11}
          text={timeStr}
          charset="alpha"
          flipsPerChar={0}
          flipDuration={0.08}
          stagger={0.03}
        />
      ) : (
        <>
          <SigninButton />
          <GuestSignin />
        </>
      )}
    </div>
  );
}
