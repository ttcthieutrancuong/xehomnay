import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CarTable } from "@/features/cars/components/car-table";
import { prisma } from "@/server/prisma";
import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";

export const metadata = { title: "Xe" };

export default async function AdminCarsPage() {
  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <Stack gap="lg">
      <AdminPageHeader
        title="Xe"
        description="Quản lý thông tin, giá tham khảo và trạng thái hiển thị xe."
        actions={
          <Button
            component="a"
            href="/admin/xe/tao-moi"
            leftSection={<IconPlus size={17} />}
          >
            Tạo mới
          </Button>
        }
      />
      <CarTable
        categoryOptions={categories.map((category) => ({
          label: category.name,
          value: String(category.id),
        }))}
      />
    </Stack>
  );
}
