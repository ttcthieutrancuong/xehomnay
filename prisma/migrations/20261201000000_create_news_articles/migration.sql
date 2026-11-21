CREATE TYPE "NewsArticleStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

CREATE TABLE "NewsArticle" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "slug" VARCHAR(200) NOT NULL,
    "excerpt" VARCHAR(320) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "content" JSONB NOT NULL,
    "coverImageUrl" VARCHAR(2048),
    "coverImagePublicId" VARCHAR(255),
    "coverImageAlt" VARCHAR(200),
    "status" "NewsArticleStatus" NOT NULL DEFAULT 'DRAFT',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "authorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "NewsArticle_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "NewsArticle_slug_key" ON "NewsArticle"("slug");
CREATE INDEX "NewsArticle_status_publishedAt_idx" ON "NewsArticle"("status", "publishedAt");
CREATE INDEX "NewsArticle_category_status_publishedAt_idx" ON "NewsArticle"("category", "status", "publishedAt");
CREATE INDEX "NewsArticle_isFeatured_status_publishedAt_idx" ON "NewsArticle"("isFeatured", "status", "publishedAt");
CREATE INDEX "NewsArticle_deletedAt_idx" ON "NewsArticle"("deletedAt");
CREATE INDEX "NewsArticle_authorId_idx" ON "NewsArticle"("authorId");

ALTER TABLE "NewsArticle"
ADD CONSTRAINT "NewsArticle_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
