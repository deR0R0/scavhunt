'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { scavdleEnabled } from "../lib/config";

const pages = {
    "Challenges": "/challenges",
    "Scavdle": "/scavdle",
    "Leaderboard": "/leaderboard",
    "Profile": "/profile"
}

export default function NavBar() {
    const pathname = usePathname();

    return (
        <div className="flex flex-row text-text-light ml-1">
            {
                Object.entries(pages).map(([name, path]) => {
                    const currPage = pathname === path
                    
                    if(!scavdleEnabled && name === "Scavdle") {
                        return null
                    }

                    return (
                        <Link href={path} key={path} className={
                            currPage ?
                            "md:m-3 m-1.5 mt-3 bg-foreground px-2 py-2 rounded-lg transition-all md:text-lg text-sm" : "md:m-3 m-1.5 mt-3 px-2 py-2 rounded-lg hover:shadow-[inset_0px_10px_20px_var(--color-foreground)] transition-shadow duration-300 md:text-lg text-sm"
                        }>{name}</Link>
                    )
                })
            }
        </div>
    )
}