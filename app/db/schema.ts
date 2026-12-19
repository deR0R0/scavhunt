import { boolean, integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

export const inputTypeEnum = pgEnum("input_type", ["text"]) // more to come later :)

export const challenges = pgTable("challenges", {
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

export const categories = pgTable("categories", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull().unique(), // matches challenges.category
    description: text().notNull().default(""),
})

export const solves = pgTable("solves", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    challID: integer().notNull(),
    personSolved: text().notNull(), // ion id: 2028rzhao1
    classOf: text().notNull(), // class of that solved, like 2028
    pointsEarned: integer().notNull(),
    timeSolved: text().notNull(), // unix time
})

export const scavdle = pgTable("scavdle", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    personRolled: text().notNull(),
    classOf: text().notNull(),
    valueRolled: integer().notNull(),
    entropyPoints: integer().notNull(),
    timeRolled: text().notNull(),
    split: integer().notNull(),
})

export const scavdleWins = pgTable("scavdleWins", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    personRolled: text().notNull(),
    classOf: text().notNull(),
    entropyPoints: integer().notNull(),
    split: integer().notNull(),
    pointsEarned: integer().notNull(), // this is diff from entropypoints; this is the amoutn of points the classOf wins
})

export const permissions = pgTable("permissions", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    ionID: text().notNull(), // no, this should not be a primary key.
    canManageOthers: boolean().notNull().default(false),
    canManageChallenges: boolean().notNull().default(false),
    canSolveChallenges: boolean().notNull().default(true),
})


// add later? - could also source from other tables
//export const individual_statistics = pgTable("individual_statistics", {

//})