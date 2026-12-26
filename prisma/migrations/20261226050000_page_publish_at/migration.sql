-- Scheduled publish of a page's saved draft.
ALTER TABLE "Page" ADD COLUMN "publishAt" TIMESTAMP(3);
CREATE INDEX "Page_publishAt_idx" ON "Page"("publishAt");
