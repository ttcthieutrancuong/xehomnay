import type { CarFuelType, CarTransmission } from "./types/car";

export const carFuelTypes: { value: CarFuelType; label: string }[] = [
  { value: "GASOLINE", label: "Xăng" },
  { value: "DIESEL", label: "Dầu Diesel" },
  { value: "ELECTRIC", label: "Điện" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "OTHER", label: "Khác" },
];

export const carTransmissions: { value: CarTransmission; label: string }[] = [
  { value: "AUTOMATIC", label: "Tự động" },
  { value: "MANUAL", label: "Số sàn" },
  { value: "OTHER", label: "Khác" },
];

export function getCarFuelLabel(value: CarFuelType) {
  return carFuelTypes.find((item) => item.value === value)?.label ?? value;
}

export function getCarTransmissionLabel(value: CarTransmission) {
  return carTransmissions.find((item) => item.value === value)?.label ?? value;
}

export function formatCarName(car: Pick<CarLike, "brand" | "model">) {
  return `${car.brand} ${car.model}`;
}

type CarLike = { brand: string; model: string };
