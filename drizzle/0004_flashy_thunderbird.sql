ALTER TYPE "public"."email_status" ADD VALUE 'processing' BEFORE 'sent';--> statement-breakpoint
ALTER TYPE "public"."email_status" ADD VALUE 'dead';--> statement-breakpoint
ALTER TABLE "email_message" ADD COLUMN "next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "email_message" ADD COLUMN "locked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "email_message" ADD COLUMN "locked_by" text;--> statement-breakpoint
ALTER TABLE "email_message" ADD COLUMN "last_attempt_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "email_message" ADD COLUMN "dead_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "email_message_pending_idx" ON "email_message" USING btree ("status","next_attempt_at","created_at");