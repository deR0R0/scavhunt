import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../lib/auth";
import { db } from "../db";
import { permissions } from "../db/schema";
import { eq } from "drizzle-orm";
import { getIonUsernameFromSession } from "../lib/queries";
import AdminPeopleList from "./admin-people-list";
import AdminPeopleAddMenu from "./admin-people-add-menu";
import AdminPeopleAdd from "./admin-people-add";
import AdminDeviceLocks from "./admin-device-locks";
import { getDeviceLocks } from "../lib/devices";

export default async function AdminPeopleManagement() {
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

    // get all perms
    const allPerms = await db.select().from(permissions)
    const locks = await getDeviceLocks()

    return (
        <div>
            <AdminPeopleList allPerms={allPerms}/>
            <AdminPeopleAddMenu>
                <AdminPeopleAdd/>
            </AdminPeopleAddMenu>
            <AdminDeviceLocks locks={locks}/>
        </div>
    )
}