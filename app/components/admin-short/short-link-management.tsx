import { db } from "@/app/db";
import { permissions } from "@/app/db/schema";
import { auth } from "@/app/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getAllShortLinks, getIonUsernameFromSession } from "@/app/lib/queries";
import AdminShortLinkList from "./short-link-list";
import AdminShortLinkAddMenu from "./short-link-menu";
import AdminShortLinkAdd from "./short-link-add";

export default async function ShortLinkManagement() {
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

    // get all links
    const allLinks = await getAllShortLinks();

    return (
        <div>
            <AdminShortLinkList allLinks={allLinks}/>
            <AdminShortLinkAddMenu>
                <AdminShortLinkAdd/>
            </AdminShortLinkAddMenu>
        </div>
    )
}