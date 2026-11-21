ALTER TABLE "NewsArticle"
ADD COLUMN "seoTitle" VARCHAR(180),
ADD COLUMN "seoDescription" VARCHAR(320);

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

INSERT INTO "SiteSettings" (
  "id", "phonePrimary", "phoneSecondary", "zaloUrl", "email",
  "addressPrimary", "addressBranch", "facebookUrl", "youtubeUrl", "xUrl", "linkedinUrl", "bannerUrl", "updatedAt"
) VALUES (
  1, '085.234.2525', '0912 112 878', 'https://zalo.me/0852342525', 'thuexe@todaytravel.vn',
  'Số 10, ngõ 253 Nguyễn Khang, phường Yên Hòa, TP. Hà Nội',
  'Thôn Thương Am, phường Hà Nam, tỉnh Ninh Bình',
  'https://www.facebook.com/xehomnaycom/',
  'https://www.youtube.com/channel/UCT25FZJgBvYnjnHG8oEvr-w',
  'https://x.com/xehomnay',
  'https://www.linkedin.com/in/xe-h%C3%B4m-nay-a6a485170',
  '/images/banner/banner.png', CURRENT_TIMESTAMP
);
