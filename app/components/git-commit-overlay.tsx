"use client";

import { GitCommitVertical } from "lucide-react";

export default function GitCommitOverlay() {
    return (
        <a href="https://github.com/deR0R0/scavhunt" className="flex flex-row fixed right-3 bottom-3 opacity-10 hover:opacity-50 duration-300"><GitCommitVertical/>{process.env.NEXT_PUBLIC_GIT_COMMIT}</a>
    )
}