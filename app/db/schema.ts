import { sql } from "drizzle-orm";
import { boolean, integer, jsonb, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

export const inputTypeEnum = pgEnum("input_type", ["text"]) // more to come later :)

export const challenges = pgTable("challenges", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    category: text().notNull(),
    isHidden: boolean().notNull(),
    title: text().notNull(),
    description: text().notNull(),
    points: integer().notNull().default(500),
    isDecreasing: boolean().notNull().default(false),
    solveHistory: jsonb().$type<{ classOf: string; points: number }[]>().notNull().default([]), // example: [{classOf: "2028", points: 500}, ...]
    inputType: inputTypeEnum().notNull().default("text"),
    answer: text().notNull(),
})

export const solves = pgTable("solves", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    challID: integer().notNull(),
    personSolved: text().notNull(), // ion id: 2028rzhao1
    classOf: text().notNull(), // class of that solved, like 2028
    pointsEarned: integer().notNull(),
})

export const permissions = pgTable("permissions", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    ionID: text().notNull(), // no, this should not be a primary key.
    canManageOthers: boolean().notNull().default(false),
    canManageChallenges: boolean().notNull().default(false),
    canSolveChallenges: boolean().notNull().default(true),
})


// add later?
//export const individual_statistics = pgTable("individual_statistics", {

//})