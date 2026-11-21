import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryForm } from "@/features/categories/components/category-form";
import { prisma } from "@/server/prisma";
import { Stack } from "@mantine/core";
import { notFound } from "next/navigation";

type PageProps = { params: Promise<{ categoryId: string }> };

export const metadata = { title: "Chỉnh sửa" };

export default async function EditCategoryPage({ params }: PageProps) {
  const { categoryId } = await params;
  const id = Number(categoryId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const category = await prisma.category.findFirst({
    where: { id, deletedAt: null },
  });
  if (!category) notFound();

  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref={`/admin/danh-muc/${id}`}
        items={[
          { label: "Danh mục", href: "/admin/danh-muc" },
          { label: category.name, href: `/admin/danh-muc/${id}` },
          { label: "Chỉnh sửa" },
        ]}
      />
      <AdminPageHeader
        title="Chỉnh sửa danh mục"
        description="Cập nhật tên, mô tả và trạng thái hiển thị."
      />
      <CategoryForm
        mode="edit"
        categoryId={id}
        initialValues={{
          name: category.name,
          description: category.description ?? "",
          isActive: category.isActive,
        }}
      />
    </Stack>
  );
}
