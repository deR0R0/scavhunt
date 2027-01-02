import { boolean, integer, pgEnum, pgSchema, pgTable, text, unique } from "drizzle-orm/pg-core";

export const scavhunt = pgSchema("scavhunt");

export const inputTypeEnum = scavhunt.enum("input_type", ["text"]) // more to come later :)

export const challenges = scavhunt.table("challenges", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    category: text().notNull(),
    isHidden: boolean().notNull(),
    title: text().notNull(),
    description: text().notNull(),
    points: integer().notNull().default(500),
    isDecreasing: boolean().notNull().default(false),
    inputType: inputTypeEnum().notNull().default("text"),
    answer: text().notNull(),
})

export const categories = scavhunt.table("categories", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull().unique(), // matches challenges.category
    description: text().notNull().default(""),
})

export const solves = scavhunt.table("solves", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    challID: integer().notNull(),
    personSolved: text().notNull(), // ion id: 2028rzhao1
    classOf: text().notNull(), // class of that solved, like 2028
    pointsEarned: integer().notNull(),
    timeSolved: text().notNull(), // unix time
})

export const scavdle = scavhunt.table("scavdle", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    personRolled: text().notNull(),
    classOf: text().notNull(),
    valueRolled: integer().notNull(),
    entropyPoints: integer().notNull(),
    timeRolled: text().notNull(),
    split: integer().notNull(),
})

export const scavdleWins = scavhunt.table("scavdleWins", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    personRolled: text().notNull(),
    classOf: text().notNull(),
    entropyPoints: integer().notNull(),
    split: integer().notNull(),
    pointsEarned: integer().notNull(), // this is diff from entropypoints; this is the amoutn of points the classOf wins
})

export const permissions = scavhunt.table("permissions", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    ionID: text().notNull(), // no, this should not be a primary key.
    canManageOthers: boolean().notNull().default(false),
    canManageChallenges: boolean().notNull().default(false),
    canSolveChallenges: boolean().notNull().default(true),
})

export const shortLinks = scavhunt.table("shortLinks", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    from: text().notNull(), // something like "hello" which goes to site/s/hello
    to: text().notNull(), // goes to https://whatever.com
})

// which accounts were used on which browser. for catching ban evasion
export const devices = scavhunt.table("devices", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    deviceID: text().notNull(), // random id from the scav_device cookie
    ionID: text().notNull(),
    fingerprint: text(), // hash, see app/lib/fingerprint.ts
    ip: text(), // last IP, see app/lib/ip.ts
    lastSeen: text().notNull(), // unix time
}, (table) => [unique().on(table.deviceID, table.ionID)])

export const deviceLocks = scavhunt.table("deviceLocks", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    ionID: text().notNull(), // who is locked
    matchedIonID: text().notNull(), // the banned person they matched with
    reason: text({ enum: ["cookie", "fingerprint+ip", "fingerprint", "ip"] }).notNull(),
    status: text({ enum: ["locked", "flagged", "cleared"] }).notNull(), // cleared = an admin freed them
    timeMatched: text().notNull(), // unix time
}, (table) => [unique().on(table.ionID, table.matchedIonID)])


// add later? - could also source from other tables
//export const individual_statistics = pgTable("individual_statistics", {

//})