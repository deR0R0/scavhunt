import { headers } from "next/headers";
import { db } from "../db";
import { auth } from "../lib/auth";
import { getChallenges, getIonUsernameFromSession } from "../lib/queries";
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
    const allChallenges = await getChallenges(false, true)

    return (
        <div className="w-full flex flex-col mt-5">
            <table border={1} cellPadding={8}>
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
                            <td>{String(c.answer ?? "")}</td>
                            <td>{c.points}</td>
                            <td>{c.isDecreasing ? "Yes" : "No"}</td>
                            <td>{c.isHidden ? "Yes" : "No"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="flex flex-row mt-10 gap-5">
                <AddChallengeMenu>
                    <ChallengeAdd/>
                </AddChallengeMenu>
            </div>
        </div>
    )
}