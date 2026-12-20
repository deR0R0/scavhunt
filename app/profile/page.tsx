import { headers } from "next/headers"
import { auth } from "../lib/auth"
import { getIonUsernameFromSession } from "../lib/queries"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { authClient } from "../lib/auth-client"
import SignoutButton from "../components/auth/signout-button"

export default async function Profile() {
    return (
        <Suspense fallback={"Loading.."}>
            <ProfileContent/>
        </Suspense>
    )
}

async function ProfileContent() {
    const session = await auth.api.getSession({ headers: await headers() })
    if(!session) redirect("/")
    const ionUser = await getIonUsernameFromSession(session?.user.id)

    return (
        <div className="p-5">
            <h1 className="text-3xl mb-1">Hello, {session.user.name}</h1>
            <p className="text-text-primary/30 mb-10">Logged in as {ionUser}</p>
            <SignoutButton/>
        </div>
    )
}