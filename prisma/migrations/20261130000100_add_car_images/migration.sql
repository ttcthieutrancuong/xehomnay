CREATE TABLE "CarImage" (
    "id" SERIAL NOT NULL,
    "carId" INTEGER NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "publicId" VARCHAR(255),
    "altText" VARCHAR(200),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CarImage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CarImage_carId_fkey" FOREIGN KEY ("carId")
        REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "CarImage" ("carId", "url", "sortOrder", "isPrimary")
SELECT "id", "imageUrl", 0, true
FROM "Car"
WHERE "imageUrl" IS NOT NULL AND "imageUrl" <> '';

CREATE UNIQUE INDEX "CarImage_carId_sortOrder_key"
ON "CarImage"("carId", "sortOrder");

CREATE INDEX "CarImage_carId_isPrimary_idx"
ON "CarImage"("carId", "isPrimary");

ALTER TABLE "Car" DROP COLUMN "imageUrl";
