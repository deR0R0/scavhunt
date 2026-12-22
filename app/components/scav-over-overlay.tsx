"use client";

import { ExclamationMark } from "lucide-react";
import { endDate, startDate } from "../lib/config";
import { Suspense, useEffect, useState } from "react";

export default function ScavoverOverlay() {
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    setIsOver(Date.now() > endDate.getTime());
  }, []);

  if (!isOver) return null;

  return (
    <div className="fixed top-[95%] left-1/2 -translate-x-1/2 bg-lighter-foreground px-5 py-2 rounded-full flex">
      <ExclamationMark className="text-red-700" strokeWidth={3} />
      Scavhunt is over! Currently viewing in Archive Mode.
      <ExclamationMark className="text-red-700" strokeWidth={3} />
    </div>
  );
}