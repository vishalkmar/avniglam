-- Per-service page settings over the service template (badge, WhatsApp text, related and package services, blocks).
ALTER TABLE "Service" ADD COLUMN "content" JSONB;
