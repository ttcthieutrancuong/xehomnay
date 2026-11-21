import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryTable } from "@/features/categories/components/category-table";
import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";

export const metadata = { title: "Danh mục" };

export default function AdminCategoriesPage() {
  return (
    <Stack gap="lg">
      <AdminPageHeader
        title="Danh mục"
        description="Quản lý các dịch vụ được hiển thị trên website."
        actions={
          <Button
            component="a"
            href="/admin/danh-muc/tao-moi"
            leftSection={<IconPlus size={17} />}
          >
            Tạo mới
          </Button>
        }
      />
      <CategoryTable />
    </Stack>
  );
}
