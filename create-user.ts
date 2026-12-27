// creates an account for someone without an Ion login. uses DATABASE_URL from .env.local
// usage: npx tsx --env-file=.env.local create-user.ts guest-jane "Jane Doe" 2028
// (or with bun: bun create-user.ts guest-jane "Jane Doe" 2028)
import { randomBytes, randomUUID } from "crypto"
import { hashPassword } from "better-auth/crypto"
import { db } from "./app/db"
import { account, user } from "./app/db/auth-schema"
import { guestEmail } from "./app/lib/guest-config"

const [username, name, year] = process.argv.slice(2)

// the guest- prefix is required so it can never match a real Ion username
if(!/^guest-[a-z0-9-]+$/.test(username ?? "") || !name?.trim() || !/^20\d{2}$/.test(year ?? "")) {
    console.error('Usage: npx tsx --env-file=.env.local create-user.ts guest-jane "Jane Doe" 2028')
    process.exit(1)
}

// in a function because node (without bun) can't do top level await here
async function main() {
    const id = randomUUID()
    const password = randomBytes(12).toString("base64url")
    const passwordHash = await hashPassword(password)
    const updatedAt = new Date()

    try {
        await db.transaction(async (tx) => {
            await tx.insert(user).values({ id, name: name.trim(), email: guestEmail(username), emailVerified: true, gradYear: Number(year) })
            await tx.insert(account).values([
                // getIonUsernameFromSession reads the username from this one
                { id: randomUUID(), accountId: username, providerId: "ion", userId: id, updatedAt },
                // this one lets them log in. accountId has to be the user id
                { id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: passwordHash, updatedAt },
            ])
        })
        console.log(`Created ${name.trim()} (class of ${year})`)
        console.log(`Username: ${username}`)
        console.log(`Password: ${password} (not shown again)`)
    } catch (error) {
        console.error("Couldn't create the user. Is the username already taken?", error)
        process.exitCode = 1
    } finally {
        await db.$client.end()
    }
}

main()
