ALTER TABLE "challenges" ADD COLUMN "isHidden" boolean NOT NULL;--> statement-breakpoint
ALTER TABLE "permissions" ADD COLUMN "canManageChallenges" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "permissions" DROP COLUMN "canAddChallenges";--> statement-breakpoint
ALTER TABLE "permissions" DROP COLUMN "canRemoveChallenges";