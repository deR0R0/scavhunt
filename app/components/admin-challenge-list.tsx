import { headers } from "next/headers";
import { db } from "../db";
import { auth } from "../lib/auth";
import { getCategoryDescriptions, getChallenges, getIonUsernameFromSession } from "../lib/queries";
import { redirect } from "next/navigation";
import { permissions } from "../db/schema";
import { eq } from "drizzle-orm";
import ChallengeAdd from "./challenge-add";
import AddChallengeMenu from "./admin-add-challenge-menu";

export async function AdminChallengeList() {
    // load all the current challenges
    // check logged in
    const session = await auth.api.getSession({ headers: await headers() })
    if(!session) redirect("/");
    // check perms
    var [userPermissions] = await db.select().from(permissions).where(eq(permissions.ionID, await getIonUsernameFromSession(session.user.id))).limit(1)

    if(!userPermissions) {
        console.log("hello")
        redirect("/challenges")
    }

    if(!userPermissions.canManageChallenges) {
        redirect("/challenges")
    }
    const allChallenges = await getChallenges(true)
    const categoryDescriptions = await getCategoryDescriptions()
    const allCategories = [...new Set(allChallenges.map((c) => c.category))]

    return (
        <div className="w-full flex flex-col mt-5">
            <table className="w-full border-collapse text-left [&_th]:border [&_td]:border [&_th]:p-2 [&_td]:p-2 [&_th]:text-left [&_td]:align-top [&_th]:align-top">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Input Type</th>
                        <th>Answer</th>
                        <th>Points</th>
                        <th>Decreasing</th>
                        <th>Hidden</th>
                    </tr>
                </thead>
                <tbody>
                    {allChallenges.map((c) => (
                        <tr key={c.id}>
                            <td>{c.id}</td>
                            <td>{c.title}</td>
                            <td>{c.category}</td>
                            <td>{c.description}</td>
                            <td>{c.inputType}</td>
                            <td>
                                <div className="blur-sm hover:blur-none duration-300">
                                    {
                                        String(c.answer ?? "")
                                    }
                                </div>
                            </td>
                            <td>{c.points}</td>
                            <td>{c.isDecreasing ? "Yes" : "No"}</td>
                            <td>{c.isHidden ? "Yes" : "No"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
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
        </div>
    )
}