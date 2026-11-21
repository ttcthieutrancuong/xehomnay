CREATE SCHEMA IF NOT EXISTS "public";

-- Bootstrap the complete schema used by the current Prisma model.

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "CarFuelType" AS ENUM ('GASOLINE', 'DIESEL', 'ELECTRIC', 'HYBRID', 'OTHER');

-- CreateEnum
CREATE TYPE "CarTransmission" AS ENUM ('AUTOMATIC', 'MANUAL', 'OTHER');

-- CreateEnum
CREATE TYPE "NewsArticleStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" VARCHAR(500),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Car" (
    "id" SERIAL NOT NULL,
    "brand" VARCHAR(80) NOT NULL,
    "model" VARCHAR(120) NOT NULL,
    "seatCount" INTEGER NOT NULL,
    "modelYear" INTEGER NOT NULL,
    "fuelType" "CarFuelType" NOT NULL,
    "transmission" "CarTransmission" NOT NULL,
    "mileageKm" INTEGER,
    "dailyPrice" INTEGER,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Car_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarImage" (
    "id" SERIAL NOT NULL,
    "carId" INTEGER NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "publicId" VARCHAR(255),
    "altText" VARCHAR(200),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CarImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsArticle" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "slug" VARCHAR(200) NOT NULL,
    "excerpt" VARCHAR(320) NOT NULL,
    "seoTitle" VARCHAR(180),
    "seoDescription" VARCHAR(320),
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

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "phonePrimary" VARCHAR(40) NOT NULL,
    "phoneSecondary" VARCHAR(40),
    "zaloUrl" VARCHAR(500) NOT NULL,
    "email" VARCHAR(200) NOT NULL,
    "addressPrimary" VARCHAR(500) NOT NULL,
    "addressBranch" VARCHAR(500),
    "facebookUrl" VARCHAR(500),
    "youtubeUrl" VARCHAR(500),
    "xUrl" VARCHAR(500),
    "linkedinUrl" VARCHAR(500),
    "bannerUrl" VARCHAR(2048),
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SiteSettings_singleton_check" CHECK ("id" = 1)
);

-- CreateTable
CREATE TABLE "_CarToCategory" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CarToCategory_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "Category_isActive_idx" ON "Category"("isActive");

-- CreateIndex
CREATE INDEX "Category_deletedAt_idx" ON "Category"("deletedAt");

-- CreateIndex
CREATE INDEX "Car_brand_idx" ON "Car"("brand");

-- CreateIndex
CREATE INDEX "Car_seatCount_idx" ON "Car"("seatCount");

-- CreateIndex
CREATE INDEX "Car_isActive_deletedAt_idx" ON "Car"("isActive", "deletedAt");

-- CreateIndex
CREATE INDEX "Car_createdAt_idx" ON "Car"("createdAt");

-- CreateIndex
CREATE INDEX "CarImage_carId_isPrimary_idx" ON "CarImage"("carId", "isPrimary");

-- CreateIndex
CREATE UNIQUE INDEX "CarImage_carId_sortOrder_key" ON "CarImage"("carId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "NewsArticle_slug_key" ON "NewsArticle"("slug");

-- CreateIndex
CREATE INDEX "NewsArticle_status_publishedAt_idx" ON "NewsArticle"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "NewsArticle_category_status_publishedAt_idx" ON "NewsArticle"("category", "status", "publishedAt");

-- CreateIndex
CREATE INDEX "NewsArticle_isFeatured_status_publishedAt_idx" ON "NewsArticle"("isFeatured", "status", "publishedAt");

-- CreateIndex
CREATE INDEX "NewsArticle_deletedAt_idx" ON "NewsArticle"("deletedAt");

-- CreateIndex
CREATE INDEX "NewsArticle_authorId_idx" ON "NewsArticle"("authorId");

-- CreateIndex
CREATE INDEX "_CarToCategory_B_index" ON "_CarToCategory"("B");

-- AddForeignKey
ALTER TABLE "CarImage" ADD CONSTRAINT "CarImage_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsArticle" ADD CONSTRAINT "NewsArticle_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CarToCategory" ADD CONSTRAINT "_CarToCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CarToCategory" ADD CONSTRAINT "_CarToCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Initialize the singleton settings row for a fresh production database.
INSERT INTO "SiteSettings" (
    "id", "phonePrimary", "phoneSecondary", "zaloUrl", "email",
    "addressPrimary", "addressBranch", "facebookUrl", "youtubeUrl",
    "xUrl", "linkedinUrl", "bannerUrl", "updatedAt"
) VALUES (
    1, '085.234.2525', '0912 112 878', 'https://zalo.me/0852342525',
    'thuexe@todaytravel.vn',
    'Số 10, ngõ 253 Nguyễn Khang, phường Yên Hòa, TP. Hà Nội',
    'Thôn Thương Am, phường Hà Nam, tỉnh Ninh Bình',
    'https://www.facebook.com/xehomnaycom/',
    'https://www.youtube.com/channel/UCT25FZJgBvYnjnHG8oEvr-w',
    'https://x.com/xehomnay',
    'https://www.linkedin.com/in/xe-h%C3%B4m-nay-a6a485170',
    '/images/banner/banner.png', CURRENT_TIMESTAMP
);

