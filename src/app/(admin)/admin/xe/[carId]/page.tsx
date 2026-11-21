import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CarDeleteButton } from "@/features/cars/components/car-delete-button";
import {
  formatCarName,
  getCarFuelLabel,
  getCarTransmissionLabel,
} from "@/features/cars/constants";
import { getCarImageDeliveryUrl } from "@/features/cars/image-url";
import { prisma } from "@/server/prisma";
import {
  Badge,
  Button,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil } from "@tabler/icons-react";
import Link from "next/link";
import { notFound } from "next/navigation";

type PageProps = { params: Promise<{ carId: string }> };
const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "long",
  timeStyle: "short",
});
const currencyFormatter = new Intl.NumberFormat("vi-VN");

export async function generateMetadata({ params }: PageProps) {
  const { carId } = await params;
  const id = Number(carId);
  if (!Number.isSafeInteger(id) || id < 1) return { title: "Xe" };
  const car = await prisma.car.findFirst({
    where: { id, deletedAt: null },
    select: { brand: true, model: true },
  });
  return { title: car ? formatCarName(car) : "Xe" };
}

export default async function CarDetailPage({ params }: PageProps) {
  const { carId } = await params;
  const id = Number(carId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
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
  if (!car) notFound();
  const carName = formatCarName(car);

  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref="/admin/xe"
        items={[{ label: "Xe", href: "/admin/xe" }, { label: carName }]}
      />
      <AdminPageHeader
        title={carName}
        description="Thông tin, hình ảnh và các dịch vụ áp dụng cho xe."
        actions={
          <Group gap="sm">
            <Link
              href={`/admin/xe/${id}/chinh-sua`}
              style={{ textDecoration: "none" }}
            >
              <Button variant="light" leftSection={<IconPencil size={17} />}>
                Chỉnh sửa
              </Button>
            </Link>
            <CarDeleteButton carId={id} carName={carName} />
          </Group>
        }
      />
      <Paper withBorder radius="lg" className="admin-entity-panel">
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          <DetailField label="Hãng xe" value={car.brand} />
          <DetailField label="Dòng xe" value={car.model} />
          <DetailField label="Số chỗ" value={`${car.seatCount} chỗ`} />
          <DetailField label="Năm sản xuất" value={String(car.modelYear)} />
          <DetailField
            label="Nhiên liệu"
            value={getCarFuelLabel(car.fuelType)}
          />
          <DetailField
            label="Hộp số"
            value={getCarTransmissionLabel(car.transmission)}
          />
          <DetailField
            label="Số km đã đi"
            value={
              car.mileageKm === null
                ? "Chưa cập nhật"
                : `${currencyFormatter.format(car.mileageKm)} km`
            }
          />
          <DetailField
            label="Giá thuê mỗi ngày"
            value={
              car.dailyPrice === null
                ? "Liên hệ báo giá"
                : `${currencyFormatter.format(car.dailyPrice)} ₫`
            }
          />
          <Stack gap={6}>
            <Text size="sm" c="dimmed">
              Danh mục dịch vụ
            </Text>
            <Group gap="xs">
              {car.categories.length ? (
                car.categories.map((category) => (
                  <Badge key={category.id} variant="light" color="blue">
                    {category.name}
                  </Badge>
                ))
              ) : (
                <Text fw={500}>Chưa gán danh mục</Text>
              )}
            </Group>
          </Stack>
          <Stack gap={6}>
            <Text size="sm" c="dimmed">
              Trạng thái
            </Text>
            <Badge
              color={car.isActive ? "teal" : "gray"}
              variant="light"
              w="fit-content"
            >
              {car.isActive ? "Đang hiển thị" : "Đang ẩn"}
            </Badge>
          </Stack>
          <Stack gap={6}>
            <Text size="sm" c="dimmed">
              Hiển thị nổi bật
            </Text>
            <Text fw={500}>{car.isFeatured ? "Có" : "Không"}</Text>
          </Stack>
          <Stack gap={6}>
            <Text size="sm" c="dimmed">
              Mô tả
            </Text>
            <Text fw={500} style={{ whiteSpace: "pre-wrap" }}>
              {car.description || "Chưa có mô tả"}
            </Text>
          </Stack>
          <DetailField
            label="Ngày tạo"
            value={dateFormatter.format(car.createdAt)}
          />
          <DetailField
            label="Cập nhật lần cuối"
            value={dateFormatter.format(car.updatedAt)}
          />
        </SimpleGrid>
        <Stack gap="sm" mt="xl">
          <Text size="sm" c="dimmed">
            Hình ảnh ({car.images.length})
          </Text>
          {car.images.length ? (
            <Group gap="sm" align="flex-start">
              {car.images.map((image) => (
                <Stack key={image.id} gap={6} w={160}>
                  <Image
                    src={getCarImageDeliveryUrl(image.url, 320)}
                    alt={image.altText || carName}
                    h={110}
                    radius="md"
                    fit="cover"
                  />
                  <Group justify="space-between" gap="xs" wrap="nowrap">
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {image.altText || `Ảnh ${image.sortOrder + 1}`}
                    </Text>
                    {image.isPrimary && (
                      <Badge size="xs" color="blue" variant="light">
                        Đại diện
                      </Badge>
                    )}
                  </Group>
                </Stack>
              ))}
            </Group>
          ) : (
            <Text size="sm" c="dimmed">
              Chưa có hình ảnh
            </Text>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}

function DetailField({
  label,
  value,
}: Readonly<{ label: string; value: string }>) {
  return (
    <Stack gap={6}>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text fw={500} style={{ overflowWrap: "anywhere" }}>
        {value}
      </Text>
    </Stack>
  );
}
