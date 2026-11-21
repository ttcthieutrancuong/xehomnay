import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CarForm } from "@/features/cars/components/car-form";
import type { CarFormValues } from "@/features/cars/types/car";
import { prisma } from "@/server/prisma";
import { Stack } from "@mantine/core";
import { notFound } from "next/navigation";

type PageProps = { params: Promise<{ carId: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { carId } = await params;
  const id = Number(carId);
  if (!Number.isSafeInteger(id) || id < 1) return { title: "Chỉnh sửa xe" };
  const car = await prisma.car.findFirst({
    where: { id, deletedAt: null },
    select: { brand: true, model: true },
  });
  return { title: car ? `${car.brand} ${car.model}` : "Chỉnh sửa xe" };
}

export default async function EditCarPage({ params }: PageProps) {
  const { carId } = await params;
  const id = Number(carId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const [car, categories] = await Promise.all([
    prisma.car.findFirst({
      where: { id, deletedAt: null },
      include: {
        categories: { select: { id: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);
  if (!car) notFound();

  const initialValues: CarFormValues = {
    brand: car.brand,
    model: car.model,
    seatCount: car.seatCount,
    modelYear: car.modelYear,
    fuelType: car.fuelType,
    transmission: car.transmission,
    mileageKm: car.mileageKm,
    dailyPrice: car.dailyPrice,
    images: car.images.map((image) => ({
      url: image.url,
      publicId: image.publicId,
      altText: image.altText ?? "",
      isPrimary: image.isPrimary,
    })),
    description: car.description ?? "",
    categoryIds: car.categories.map((category) => category.id),
    isActive: car.isActive,
    isFeatured: car.isFeatured,
  };

  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref={`/admin/xe/${id}`}
        items={[
          { label: "Xe", href: "/admin/xe" },
          { label: `${car.brand} ${car.model}`, href: `/admin/xe/${id}` },
          { label: "Chỉnh sửa" },
        ]}
      />
      <AdminPageHeader
        title="Chỉnh sửa xe"
        description="Cập nhật thông tin, hình ảnh và dịch vụ của xe."
      />
      <CarForm
        mode="edit"
        carId={id}
        initialValues={initialValues}
        categoryOptions={categories.map((category) => ({
          label: category.name,
          value: String(category.id),
        }))}
      />
    </Stack>
  );
}
