CREATE TABLE "scavhunt"."deviceLocks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."deviceLocks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"ionID" text NOT NULL,
	"matchedIonID" text NOT NULL,
	"reason" text NOT NULL,
	"status" text NOT NULL,
	"timeMatched" text NOT NULL,
	CONSTRAINT "deviceLocks_ionID_matchedIonID_unique" UNIQUE("ionID","matchedIonID")
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."devices" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."devices_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"deviceID" text NOT NULL,
	"ionID" text NOT NULL,
	"fingerprint" text,
	"lastSeen" text NOT NULL,
	CONSTRAINT "devices_deviceID_ionID_unique" UNIQUE("deviceID","ionID")
);
