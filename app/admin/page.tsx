import { Suspense } from "react";
import { AdminChallengeList } from "../components/admin-challenge-list";

export default function Admin() {
    return (
        <div className="flex flex-col p-5">
            <div className="flex flex-col">
                <h1 className="text-3xl mb-2">Admin Panel</h1>
                <p className="mb-6 text-text-primary/30">Do not let others see this dashboard</p>
                <h1 className="text-2xl">Challenge Management</h1>
                <p className="mb-2 text-text-primary/30">Manage challenges here. Add or remove. Requires the "Manage Challenges" permission.</p>
                <Suspense fallback={"loading"}>
                    <AdminChallengeList/>
                </Suspense>
            </div>
        </div>
    )
}