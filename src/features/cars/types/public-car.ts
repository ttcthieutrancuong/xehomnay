import type { CarFuelType, CarTransmission } from "./car";

export type PublicCar = {
  id: number;
  brand: string;
  model: string;
  seatCount: number;
  modelYear: number;
  mileageKm: number | null;
  fuelType: CarFuelType;
  transmission: CarTransmission;
  dailyPrice: number | null;
  description: string | null;
  isFeatured: boolean;
  categories: { id: number; name: string }[];
  images: {
    id: number;
    url: string;
    altText: string | null;
    sortOrder: number;
    isPrimary: boolean;
  }[];
};
