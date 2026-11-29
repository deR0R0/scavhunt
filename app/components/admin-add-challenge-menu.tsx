'use client';

import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";

export default function AddChallengeMenu({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="flex flex-row mt-10 gap-5">
            <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                className="flex flex-row bg-foreground px-3 py-2 rounded-xl hover:bg-lighter-foreground"
            >
                <Plus />Add
            </button>
            <div className={isOpen ? "" : "hidden"}>
                {children}
            </div>
        </div>
    );
}