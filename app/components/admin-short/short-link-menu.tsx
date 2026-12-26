'use client';

import { createContext, useContext, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";

const ShortLinkAddContext = createContext<{ close: () => void } | null>(null)

export function useShortLinkMenu() {
    const context = useContext(ShortLinkAddContext)
    if(!context) {
        throw new Error("ShortLinkAddContext can onlyb e used inside of add people!")
    }
    return context;
}

export default function AdminShortLinkAddMenu({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <ShortLinkAddContext.Provider value={{ close: () => setIsOpen(false) }}>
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
        </ShortLinkAddContext.Provider>
    );
}