CREATE TABLE "scavdleWins" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavdleWins_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"personRolled" text NOT NULL,
	"classOf" text NOT NULL,
	"entropyPoints" integer NOT NULL,
	"split" integer NOT NULL,
	"pointsEarned" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scavdle" DROP COLUMN "win";