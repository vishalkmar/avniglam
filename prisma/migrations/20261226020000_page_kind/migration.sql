-- Template pages: the editable layout of fixed routes (services hub, categories, contact, FAQ, 404).
CREATE TYPE "PageKind" AS ENUM ('PAGE', 'TEMPLATE');
ALTER TABLE "Page" ADD COLUMN "kind" "PageKind" NOT NULL DEFAULT 'PAGE';
