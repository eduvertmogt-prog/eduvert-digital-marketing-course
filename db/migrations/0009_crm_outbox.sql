CREATE TABLE "crm_outbox" (
	"submission_id" uuid PRIMARY KEY NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_until" timestamp with time zone,
	"last_status" integer,
	"last_error" text,
	"crm_outcome" text,
	"crm_reference" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	CONSTRAINT "crm_outbox_status_check" CHECK ("crm_outbox"."status" in ('pending', 'sent', 'rejected'))
);
--> statement-breakpoint
ALTER TABLE "enquiries" ADD COLUMN "submission_id" uuid;--> statement-breakpoint
ALTER TABLE "enquiries" ADD COLUMN "attribution" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
CREATE INDEX "crm_outbox_due_idx" ON "crm_outbox" USING btree ("next_attempt_at") WHERE "crm_outbox"."status" = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "enquiries_submission_id_idx" ON "enquiries" USING btree ("submission_id");