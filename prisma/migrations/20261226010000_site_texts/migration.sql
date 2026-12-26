-- Owner's wording for short site texts (Admin > Site texts). Defaults live in the code.
CREATE TABLE "SiteText" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SiteText_pkey" PRIMARY KEY ("key")
);
