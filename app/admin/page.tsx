import { Suspense } from "react";
import { AdminChallengeList } from "../components/admin-challenge-list";
import AdminPeopleManagement from "../components/admin-people-management";
import AdminShortLinkList from "../components/admin-short/short-link-list";
import ShortLinkManagement from "../components/admin-short/short-link-management";

export default function Admin() {
    return (
        <div className="flex flex-col p-5">
            <div className="flex flex-col">
                <h1 className="text-3xl mb-2">Admin Panel</h1>
                <p className="mb-6 text-text-primary/30">Do not let others see this dashboard</p>
                <h1 className="text-3xl mb-2">People Management</h1>
                <p className="mb-6 text-text-primary/30">Manage people here. You need the "Manage Others" permission.</p>
                <Suspense fallback={"loading"}>
                    <AdminPeopleManagement/>
                </Suspense>
                <h1 className="text-2xl mt-5">Challenge Management</h1>
                <p className="mb-2 text-text-primary/30">Manage challenges here. Add or remove. Requires the "Manage Challenges" permission.</p>
                <Suspense fallback={"loading"}>
                    <AdminChallengeList/>
                </Suspense>
                <h1 className="text-2xl mt-5">Short Links</h1>
                <p className="mb-2 text-text-primary/30">Manage links here. Add or remove. Requires the "Manage Challenges" permission.</p>
                <Suspense fallback={"loading"}>
                    <ShortLinkManagement/>
                </Suspense>
            </div>
        </div>
    )
}