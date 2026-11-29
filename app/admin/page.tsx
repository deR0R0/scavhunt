import { Suspense } from "react";
import { ChallengeList } from "../components/admin-challenge-list";

export default function Admin() {
    return (
        <div className="flex flex-col p-5">
            <div className="flex flex-col">
                <h1 className="text-3xl">Challenge Management</h1>
                <Suspense fallback={"loading"}>
                <ChallengeList/>
                </Suspense>
            </div>
        </div>
    )
}