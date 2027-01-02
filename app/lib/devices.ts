import { randomUUID } from "crypto";
import { and, countDistinct, eq, exists, inArray, ne, or } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { db } from "@/app/db";
import { deviceLocks, devices, permissions } from "@/app/db/schema";
import { fingerprintAndIPLocks, fingerprintOnlyLocks, maxAccountsPerIP } from "./config";
import { getClientNetwork } from "./ip";

// "hardware" bans: finds people who dodge a ban by switching to another account.
// - same cookie as a banned person -> locked
// - only the same fingerprint and/or IP -> flagged for an admin to look at (config.ts can make some of these lock)
// everything here fails open: if it breaks, people can still play.

const DEVICE_COOKIE = "scav_device"
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

export const LOCKED_MESSAGE = "Your account is locked from solving challenges. Contact the webmaster to unlock it."

// strongest to weakest
const REASONS = ["cookie", "fingerprint+ip", "fingerprint", "ip"] as const

const now = () => String(Math.floor(Date.now() / 1000))

// a lock only counts while the person it matched with is still banned
const matchedIsBanned = exists(
    db.select({ id: permissions.id }).from(permissions)
        .where(and(eq(permissions.ionID, deviceLocks.matchedIonID), eq(permissions.canSolveChallenges, false)))
)

export async function isDeviceLocked(ionID: string) {
    try {
        const [lock] = await db.select({ id: deviceLocks.id }).from(deviceLocks)
            .where(and(eq(deviceLocks.ionID, ionID), eq(deviceLocks.status, "locked"), matchedIsBanned))
            .limit(1)
        return Boolean(lock)
    } catch (err) {
        console.error("Couldn't check device locks:", err)
        return false
    }
}

export async function getDeviceLocks() {
    return db.select().from(deviceLocks).where(matchedIsBanned).orderBy(deviceLocks.id)
}

// remembers which device this account is on, then checks if a banned person used it.
// only call this in route handlers, since it sets a cookie. returns if they're locked
export async function checkDevice(ionID: string, rawFingerprint: unknown) {
    try {
        const fingerprint = typeof rawFingerprint === "string" && /^[0-9a-f]{64}$/.test(rawFingerprint) ? rawFingerprint : null

        const ip = getClientNetwork(await headers())

        const cookieStore = await cookies()
        const oldID = cookieStore.get(DEVICE_COOKIE)?.value
        const deviceID = oldID && /^[0-9a-f-]{36}$/.test(oldID) ? oldID : randomUUID()
        cookieStore.set(DEVICE_COOKIE, deviceID, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: COOKIE_MAX_AGE,
            path: "/",
        })

        await db.insert(devices)
            .values({ deviceID, ionID, fingerprint, ip, lastSeen: now() })
            .onConflictDoUpdate({
                target: [devices.deviceID, devices.ionID],
                set: { lastSeen: now(), ...(fingerprint ? { fingerprint } : {}), ...(ip ? { ip } : {}) },
            })

        // lots of accounts on one IP means it's a shared network, so it doesn't tell us anything
        let matchIP = false
        if(ip) {
            const [{ accounts }] = await db.select({ accounts: countDistinct(devices.ionID) }).from(devices).where(eq(devices.ip, ip))
            matchIP = accounts <= maxAccountsPerIP
        }

        // find banned people that used this device or network
        const matches = await db.select({ ionID: devices.ionID, deviceID: devices.deviceID, fingerprint: devices.fingerprint, ip: devices.ip }).from(devices)
            .innerJoin(permissions, and(eq(permissions.ionID, devices.ionID), eq(permissions.canSolveChallenges, false)))
            .where(and(
                ne(devices.ionID, ionID),
                or(eq(devices.deviceID, deviceID), fingerprint ? eq(devices.fingerprint, fingerprint) : undefined, ip && matchIP ? eq(devices.ip, ip) : undefined),
            ))

        for(const matchedIonID of new Set(matches.map((m) => m.ionID))) {
            const theirs = matches.filter((m) => m.ionID === matchedIonID)
            const sameCookie = theirs.some((m) => m.deviceID === deviceID)
            const sameFingerprint = fingerprint !== null && theirs.some((m) => m.fingerprint === fingerprint)
            const sameIP = matchIP && theirs.some((m) => m.ip === ip)

            const reason = sameCookie ? "cookie" : sameFingerprint && sameIP ? "fingerprint+ip" : sameFingerprint ? "fingerprint" : "ip"
            const shouldLock = sameCookie || (sameFingerprint && (fingerprintOnlyLocks || (sameIP && fingerprintAndIPLocks)))
            const status = shouldLock ? "locked" : "flagged"
            const values = { ionID, matchedIonID, reason, status, timeMatched: now() } as const
            const weakerReasons = REASONS.slice(REASONS.indexOf(reason) + 1)

            // a flag can turn into a lock or a stronger flag, but if an admin cleared it, it stays cleared
            const changed = await db.insert(deviceLocks).values(values).onConflictDoUpdate({
                target: [deviceLocks.ionID, deviceLocks.matchedIonID],
                set: { reason, status, timeMatched: values.timeMatched },
                setWhere: and(
                    eq(deviceLocks.status, "flagged"),
                    status === "locked" ? undefined : inArray(deviceLocks.reason, weakerReasons),
                ),
            }).returning({ id: deviceLocks.id })

            if(changed.length > 0) {
                console.log(`${ionID} was ${status}: same ${reason} as banned user ${matchedIonID}`)
            }
        }
    } catch (err) {
        console.error("Device check failed:", err)
    }

    return isDeviceLocked(ionID)
}
