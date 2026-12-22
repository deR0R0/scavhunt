import { headers } from "next/headers";
import { db } from "../db";
import { auth } from "../lib/auth";
import { getCategoryDescriptions, getChallenges, getChallengeSolves, getIonUsernameFromSession } from "../lib/queries";
import { redirect } from "next/navigation";
import { permissions } from "../db/schema";
import { eq } from "drizzle-orm";
import ChallengeAdd from "./challenge-add";
import AddChallengeMenu from "./admin-add-challenge-menu";
import AdminChallengeTable from "./admin-challenge-table";
import AdminSolvesList from "./admin-solves-list";

export async function AdminChallengeList() {
    // load all the current challenges
    // check logged in
    const session = await auth.api.getSession({ headers: await headers() })
    if(!session) redirect("/");
    // check perms
    var [userPermissions] = await db.select().from(permissions).where(eq(permissions.ionID, await getIonUsernameFromSession(session.user.id))).limit(1)

    if(!userPermissions) {
        redirect("/challenges")
    }

    if(!userPermissions.canManageChallenges) {
        redirect("/challenges")
    }
    const allChallenges = await getChallenges(true)
    const categoryDescriptions = await getCategoryDescriptions()
    const allCategories = [...new Set(allChallenges.map((c) => c.category))]

    const challengeSolves = await getChallengeSolves()

    return (
        <div className="w-full flex flex-col mt-5">
            <AdminChallengeTable allChallenges={allChallenges}/>
            <div className="flex flex-row gap-5">
                <AddChallengeMenu>
                    <ChallengeAdd/>
                </AddChallengeMenu>
            </div>
            <h2 className="text-2xl mt-10 mb-1">Category Descriptions</h2>
            <p className="text-text-primary/30 mb-3">Change category descriptions here. Requires the "Manage Challenges" permission.</p>
            <div className="flex flex-col gap-3 mt-3">
                {allCategories.map((category) => (
                    <form key={category} action="/api/category/edit" method="POST" className="flex flex-row items-center gap-3">
                        <input type="hidden" name="name" value={category}/>
                        <span className="w-40">{category}</span>
                        <input type="text" name="description" defaultValue={categoryDescriptions[category] ?? ""} placeholder="category description" className="w-96 bg-lighter-foreground px-2 py-1 rounded-lg outline-none placeholder:text-text-primary/20"/>
                        <button type="submit" className="bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground">Save</button>
                    </form>
                ))}
            </div>
            <div className="flex flex-col mt-10">
                <AdminSolvesList challSolves={challengeSolves}/>
            </div>
        </div>
    )
}