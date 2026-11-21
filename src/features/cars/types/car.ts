export type CarFuelType =
  "GASOLINE" | "DIESEL" | "ELECTRIC" | "HYBRID" | "OTHER";

export type CarTransmission = "AUTOMATIC" | "MANUAL" | "OTHER";

export type CarCategory = {
  id: number;
  name: string;
};

export type CarImage = {
  id: number;
  url: string;
  publicId: string | null;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
};

export type CarImageFormValue = {
  url: string;
  publicId: string | null;
  altText: string;
  isPrimary: boolean;
};

export type Car = {
  id: number;
  brand: string;
  model: string;
  seatCount: number;
  modelYear: number;
  fuelType: CarFuelType;
  transmission: CarTransmission;
  mileageKm: number | null;
  dailyPrice: number | null;
  description: string | null;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  categories: CarCategory[];
  images: CarImage[];
};

export type CarFormValues = {
  brand: string;
  model: string;
  seatCount: number;
  modelYear: number;
  fuelType: CarFuelType;
  transmission: CarTransmission;
  mileageKm: number | null;
  dailyPrice: number | null;
  images: CarImageFormValue[];
  description: string;
  categoryIds: number[];
  isActive: boolean;
  isFeatured: boolean;
};
