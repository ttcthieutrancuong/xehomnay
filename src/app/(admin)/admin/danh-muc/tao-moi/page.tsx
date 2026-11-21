import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryForm } from "@/features/categories/components/category-form";
import { Stack } from "@mantine/core";

export const metadata = { title: "Thêm danh mục" };

export default function CreateCategoryPage() {
  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref="/admin/danh-muc"
        items={[
          { label: "Danh mục", href: "/admin/danh-muc" },
          { label: "Tạo mới" },
        ]}
      />
      <AdminPageHeader
        title="Tạo danh mục"
        description="Nhập thông tin dịch vụ và trạng thái hiển thị."
      />
      <CategoryForm mode="create" />
    </Stack>
  );
}
