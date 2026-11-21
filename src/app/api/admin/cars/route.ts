import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { carSchema } from "@/features/cars/schemas/car.schema";
import { isValidCarImageAsset } from "@/features/cars/server/cloudinary";
import { SUCCESS_MESSAGE } from "@/lib/constants";
import { prisma } from "@/server/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(120).default(""),
  status: z.enum(["active", "inactive"]).optional(),
  seatCounts: z.string().max(300).optional(),
  categories: z.string().max(500).optional(),
  sort: z
    .enum([
      "brand",
      "model",
      "seatCount",
      "modelYear",
      "dailyPrice",
      "isActive",
      "createdAt",
    ])
    .default("createdAt"),
  direction: z.enum(["asc", "desc"]).default("desc"),
});

function parseIds(value?: string) {
  if (!value) return [];
  const ids = value.split(",").map(Number);
  return ids.every((id) => Number.isSafeInteger(id) && id > 0)
    ? [...new Set(ids)]
    : null;
}

async function validateCategories(categoryIds: number[]) {
  const count = await prisma.category.count({
    where: { id: { in: categoryIds }, deletedAt: null },
  });
  return count === categoryIds.length;
}

export async function GET(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const parsed = querySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Bộ lọc không hợp lệ." },
      { status: 400 },
    );
  }

  const {
    page,
    pageSize,
    search,
    status,
    seatCounts,
    categories,
    sort,
    direction,
  } = parsed.data;
  const categoryIds = parseIds(categories);
  const seatCountValues = parseIds(seatCounts);
  if (
    categoryIds === null ||
    seatCountValues === null ||
    seatCountValues.some((value) => value > 100)
  ) {
    return NextResponse.json(
      { message: "Bộ lọc danh mục hoặc số chỗ không hợp lệ." },
      { status: 400 },
    );
  }

  const where = {
    deletedAt: null,
    ...(search
      ? {
          OR: [
            { brand: { contains: search, mode: "insensitive" as const } },
            { model: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status ? { isActive: status === "active" } : {}),
    ...(seatCountValues.length ? { seatCount: { in: seatCountValues } } : {}),
    ...(categoryIds.length
      ? { categories: { some: { id: { in: categoryIds }, deletedAt: null } } }
      : {}),
  };
  const orderBy = { [sort]: direction };
  const [rows, rowCount] = await Promise.all([
    prisma.car.findMany({
      where,
      orderBy: [orderBy, { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        categories: {
          where: { deletedAt: null },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        },
      },
    }),
    prisma.car.count({ where }),
  ]);

  return NextResponse.json({ rows, rowCount });
}

export async function POST(request: Request) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const parsed = carSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        message:
          parsed.error.issues[0]?.message ?? "Thông tin xe không hợp lệ.",
      },
      { status: 400 },
    );
  }
  if (!(await validateCategories(parsed.data.categoryIds))) {
    return NextResponse.json(
      { message: "Một hoặc nhiều danh mục không còn khả dụng." },
      { status: 400 },
    );
  }
  if (!parsed.data.images.every((image) => isValidCarImageAsset(image.url, image.publicId))) {
    return NextResponse.json({ message: "Một hoặc nhiều hình ảnh không hợp lệ." }, { status: 400 });
  }

  const { categoryIds, images, ...carData } = parsed.data;
  const car = await prisma.car.create({
    data: {
      ...carData,
      description: carData.description || null,
      categories: { connect: categoryIds.map((id) => ({ id })) },
      images: {
        create: images.map((image, sortOrder) => ({
          ...image,
          altText: image.altText || null,
          sortOrder,
          isPrimary: sortOrder === 0,
        })),
      },
    },
  });

  return NextResponse.json({ message: SUCCESS_MESSAGE, car }, { status: 201 });
}
