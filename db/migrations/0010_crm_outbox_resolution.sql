ALTER TABLE "crm_outbox" ADD COLUMN "resolved_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "crm_outbox" ADD COLUMN "resolution_note" text;--> statement-breakpoint
ALTER TABLE "crm_outbox" ADD CONSTRAINT "crm_outbox_resolution_check" CHECK ("crm_outbox"."resolved_at" is null or ("crm_outbox"."status" = 'rejected' and char_length(btrim("crm_outbox"."resolution_note")) >= 3));