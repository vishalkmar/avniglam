-- Per-category page settings over the category template (banner texts, photos, colours, hidden and extra blocks).
ALTER TABLE "ServiceCategory" ADD COLUMN "content" JSONB;
