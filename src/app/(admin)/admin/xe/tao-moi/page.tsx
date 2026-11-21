import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { CarForm } from "@/features/cars/components/car-form";
import { prisma } from "@/server/prisma";
import { Stack, Title } from "@mantine/core";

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
      <Title order={1} size="h2" c="blue.9">
        Tạo mới
      </Title>
      <CarForm mode="create" categoryOptions={categoryOptions} />
    </Stack>
  );
}
