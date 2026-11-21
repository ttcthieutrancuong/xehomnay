import { requireAdminApi } from "@/features/auth/server/require-admin-api";
import { carSchema } from "@/features/cars/schemas/car.schema";
import {
  destroyCarImages,
  isValidCarImageAsset,
} from "@/features/cars/server/cloudinary";
import type { Prisma } from "@/generated/prisma/client";
import { SUCCESS_MESSAGE } from "@/lib/constants";
import { prisma } from "@/server/prisma";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ carId: string }> };

async function getCarId(params: RouteContext["params"]) {
  const { carId } = await params;
  const id = Number(carId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const id = await getCarId(params);
  if (!id) {
    return NextResponse.json({ message: "Xe không hợp lệ." }, { status: 400 });
  }

  const car = await prisma.car.findFirst({
    where: { id, deletedAt: null },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      categories: {
        where: { deletedAt: null },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      },
    },
  });
  if (!car) {
    return NextResponse.json(
      { message: "Không tìm thấy xe." },
      { status: 404 },
    );
  }

  return NextResponse.json({ car });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const id = await getCarId(params);
  if (!id) {
    return NextResponse.json({ message: "Xe không hợp lệ." }, { status: 400 });
  }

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
  if (!parsed.data.images.every((image) => isValidCarImageAsset(image.url, image.publicId))) {
    return NextResponse.json({ message: "Một hoặc nhiều hình ảnh không hợp lệ." }, { status: 400 });
  }

  const [currentCar, categoryCount] = await Promise.all([
    prisma.car.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, images: { select: { publicId: true } } },
    }),
    prisma.category.count({
      where: { id: { in: parsed.data.categoryIds }, deletedAt: null },
    }),
  ]);
  if (!currentCar) {
    return NextResponse.json(
      { message: "Không tìm thấy xe." },
      { status: 404 },
    );
  }
  if (categoryCount !== parsed.data.categoryIds.length) {
    return NextResponse.json(
      { message: "Một hoặc nhiều danh mục không còn khả dụng." },
      { status: 400 },
    );
  }

  const { categoryIds, images, ...carData } = parsed.data;
  const updateData: Prisma.CarUpdateInput = {
    ...carData,
    description: carData.description || null,
    categories: { set: categoryIds.map((categoryId) => ({ id: categoryId })) },
    images: {
      deleteMany: {},
      create: images.map((image, sortOrder) => ({
        ...image,
        altText: image.altText || null,
        sortOrder,
        isPrimary: sortOrder === 0,
      })),
    },
  };
  const car = await prisma.car.update({
    where: { id },
    data: updateData,
  });

  const nextPublicIds = new Set(
    images.flatMap((image) => (image.publicId ? [image.publicId] : [])),
  );
  const removedPublicIds = currentCar.images.flatMap((image) =>
    image.publicId && !nextPublicIds.has(image.publicId) ? [image.publicId] : [],
  );
  if (removedPublicIds.length > 0) {
    try {
      const stillReferenced = await prisma.carImage.findMany({
        where: { publicId: { in: removedPublicIds } },
        select: { publicId: true },
      });
      const referencedIds = new Set(
        stillReferenced.flatMap((image) => (image.publicId ? [image.publicId] : [])),
      );
      const safeToDelete = removedPublicIds.filter((publicId) => !referencedIds.has(publicId));
      const results = await destroyCarImages(safeToDelete);
      if (results?.some((result) => !result.success)) {
        console.error("Một số ảnh Cloudinary cũ chưa được xoá.");
      }
    } catch (error) {
      console.error("Không thể dọn ảnh xe đã bị gỡ:", error);
    }
  }

  return NextResponse.json({ message: SUCCESS_MESSAGE, car });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const authError = await requireAdminApi();
  if (authError) return authError;

  const id = await getCarId(params);
  if (!id) {
    return NextResponse.json({ message: "Xe không hợp lệ." }, { status: 400 });
  }

  const result = await prisma.car.updateMany({
    where: { id, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (result.count === 0) {
    return NextResponse.json(
      { message: "Không tìm thấy xe." },
      { status: 404 },
    );
  }

  return NextResponse.json({ message: SUCCESS_MESSAGE });
}
