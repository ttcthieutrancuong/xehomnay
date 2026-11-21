import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CarForm } from "@/features/cars/components/car-form";
import { prisma } from "@/server/prisma";
import { Stack } from "@mantine/core";

export const metadata = { title: "Tạo xe" };

export default async function CreateCarPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true, deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
  const categoryOptions = categories.map((category) => ({
    label: category.name,
    value: String(category.id),
  }));

  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref="/admin/xe"
        items={[{ label: "Xe", href: "/admin/xe" }, { label: "Tạo mới" }]}
      />
      <AdminPageHeader
        title="Thêm xe"
        description="Nhập thông tin, hình ảnh và dịch vụ áp dụng cho xe."
      />
      <CarForm mode="create" categoryOptions={categoryOptions} />
    </Stack>
  );
}
