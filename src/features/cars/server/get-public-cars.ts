import "server-only";

import { prisma } from "@/server/prisma";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import type { PublicCar } from "../types/public-car";

const publicCarSelection = {
  id: true,
  brand: true,
  model: true,
  seatCount: true,
  modelYear: true,
  mileageKm: true,
  fuelType: true,
  transmission: true,
  dailyPrice: true,
  description: true,
  isFeatured: true,
  categories: {
    where: { isActive: true, deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  },
  images: {
    select: {
      id: true,
      url: true,
      altText: true,
      sortOrder: true,
      isPrimary: true,
    },
    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
  },
} satisfies Prisma.CarSelect;

const publicCarCatalogSelection = {
  ...publicCarSelection,
  images: { ...publicCarSelection.images, take: 1 },
} satisfies Prisma.CarSelect;

export const getPublicCars = cache(async (): Promise<PublicCar[]> =>
  prisma.car.findMany({
    where: { isActive: true, isFeatured: true, deletedAt: null },
    select: publicCarSelection,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  }),
);

export const getPublicCarsByCategory = cache(
  async (categoryId: number): Promise<PublicCar[]> =>
    prisma.car.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        categories: {
          some: { id: categoryId, isActive: true, deletedAt: null },
        },
      },
      select: publicCarSelection,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    }),
);

export type PublicCarCatalogFilters = {
  search: string;
  seatCount: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  sort: "recommended" | "price-asc" | "price-desc" | "seats-asc";
};

export const searchPublicCarsByCategory = cache(
  async (
    categoryId: number,
    filters: PublicCarCatalogFilters,
    page: number,
    pageSize = 9,
  ) => {
    const where: Prisma.CarWhereInput = {
      isActive: true,
      deletedAt: null,
      categories: {
        some: { id: categoryId, isActive: true, deletedAt: null },
      },
      ...(filters.search
        ? {
            OR: [
              { brand: { contains: filters.search, mode: "insensitive" } },
              { model: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(filters.seatCount ? { seatCount: filters.seatCount } : {}),
      ...(filters.minPrice !== null || filters.maxPrice !== null
        ? {
            dailyPrice: {
              not: null,
              ...(filters.minPrice !== null ? { gte: filters.minPrice } : {}),
              ...(filters.maxPrice !== null ? { lte: filters.maxPrice } : {}),
            },
          }
        : {}),
    };

    const orderBy: Prisma.CarOrderByWithRelationInput[] =
      filters.sort === "price-asc"
        ? [{ dailyPrice: { sort: "asc", nulls: "last" } }, { id: "desc" }]
        : filters.sort === "price-desc"
          ? [{ dailyPrice: { sort: "desc", nulls: "last" } }, { id: "desc" }]
          : filters.sort === "seats-asc"
            ? [{ seatCount: "asc" }, { id: "desc" }]
            : [{ isFeatured: "desc" }, { createdAt: "desc" }, { id: "desc" }];

    const [cars, rowCount] = await Promise.all([
      prisma.car.findMany({
        where,
        select: publicCarCatalogSelection,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.car.count({ where }),
    ]);

    return { cars, rowCount };
  },
);

export const getPublicSeatOptionsByCategory = cache(async (categoryId: number) => {
  const rows = await prisma.car.findMany({
    where: {
      isActive: true,
      deletedAt: null,
      categories: {
        some: { id: categoryId, isActive: true, deletedAt: null },
      },
    },
    select: { seatCount: true },
    distinct: ["seatCount"],
    orderBy: { seatCount: "asc" },
  });

  return rows.map((row) => row.seatCount);
});

export const getPublicCarById = cache(
  async (carId: number): Promise<PublicCar | null> =>
    prisma.car.findFirst({
      where: { id: carId, isActive: true, deletedAt: null },
      select: publicCarSelection,
    }),
);
