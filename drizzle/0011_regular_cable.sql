CREATE TABLE "scavdle" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavdle_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"personRolled" text NOT NULL,
	"valueRolled" integer NOT NULL,
	"entropyPoints" integer NOT NULL,
	"timeRolled" text NOT NULL
);
