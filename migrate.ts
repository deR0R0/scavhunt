import { config } from "dotenv"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"

config({ path: ".env.local" })

const db = drizzle(process.env.DATABASE_URL!)

try {
    await migrate(db, { migrationsFolder: "./drizzle" })
    console.log("Migrations applied")
} catch (error) {
    console.error(error)
} finally {
    await db.$client.end()
}