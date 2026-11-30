CREATE TABLE "solves" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "solves_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"challID" integer NOT NULL,
	"personSolved" text NOT NULL,
	"classOf" text NOT NULL,
	"pointsEarned" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "challenges" DROP COLUMN "solveHistory";