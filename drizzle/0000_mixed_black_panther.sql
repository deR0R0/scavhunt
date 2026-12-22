CREATE SCHEMA "scavhunt";
--> statement-breakpoint
CREATE TYPE "scavhunt"."input_type" AS ENUM('text');--> statement-breakpoint
CREATE TABLE "scavhunt"."account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"grad_year" integer,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	CONSTRAINT "categories_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."challenges" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."challenges_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"category" text NOT NULL,
	"isHidden" boolean NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"points" integer DEFAULT 500 NOT NULL,
	"isDecreasing" boolean DEFAULT false NOT NULL,
	"inputType" "scavhunt"."input_type" DEFAULT 'text' NOT NULL,
	"answer" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."permissions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."permissions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"ionID" text NOT NULL,
	"canManageOthers" boolean DEFAULT false NOT NULL,
	"canManageChallenges" boolean DEFAULT false NOT NULL,
	"canSolveChallenges" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."scavdle" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."scavdle_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"personRolled" text NOT NULL,
	"classOf" text NOT NULL,
	"valueRolled" integer NOT NULL,
	"entropyPoints" integer NOT NULL,
	"timeRolled" text NOT NULL,
	"split" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."scavdleWins" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."scavdleWins_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"personRolled" text NOT NULL,
	"classOf" text NOT NULL,
	"entropyPoints" integer NOT NULL,
	"split" integer NOT NULL,
	"pointsEarned" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scavhunt"."solves" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scavhunt"."solves_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"challID" integer NOT NULL,
	"personSolved" text NOT NULL,
	"classOf" text NOT NULL,
	"pointsEarned" integer NOT NULL,
	"timeSolved" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scavhunt"."account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "scavhunt"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scavhunt"."session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "scavhunt"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "scavhunt"."account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "scavhunt"."session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "scavhunt"."verification" USING btree ("identifier");