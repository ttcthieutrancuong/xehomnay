CREATE TYPE "CarFuelType" AS ENUM ('GASOLINE', 'DIESEL', 'ELECTRIC', 'HYBRID', 'OTHER');
CREATE TYPE "CarTransmission" AS ENUM ('AUTOMATIC', 'MANUAL', 'OTHER');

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
    "imageUrl" VARCHAR(2048),
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Car_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "_CarToCategory" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_CarToCategory_AB_pkey" PRIMARY KEY ("A", "B")
);

CREATE INDEX "Car_brand_idx" ON "Car"("brand");
CREATE INDEX "Car_seatCount_idx" ON "Car"("seatCount");
CREATE INDEX "Car_isActive_deletedAt_idx" ON "Car"("isActive", "deletedAt");
CREATE INDEX "Car_createdAt_idx" ON "Car"("createdAt");
CREATE INDEX "_CarToCategory_B_index" ON "_CarToCategory"("B");

ALTER TABLE "_CarToCategory"
ADD CONSTRAINT "_CarToCategory_A_fkey"
FOREIGN KEY ("A") REFERENCES "Car"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "_CarToCategory"
ADD CONSTRAINT "_CarToCategory_B_fkey"
FOREIGN KEY ("B") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
