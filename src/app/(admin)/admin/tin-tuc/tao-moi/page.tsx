import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NewsArticleForm } from "@/features/news/components/news-article-form";
import { Stack } from "@mantine/core";

export const metadata = { title: "Tạo bài viết" };

export default function CreateNewsArticlePage() {
  return (
    <Stack gap="lg">
      <AdminPageBreadcrumb
        backHref="/admin/tin-tuc"
        items={[
          { label: "Tin tức", href: "/admin/tin-tuc" },
          { label: "Tạo mới" },
        ]}
      />
      <AdminPageHeader
        title="Tạo bài viết"
        description="Soạn nội dung, chọn ảnh bìa và thiết lập trạng thái đăng."
      />
      <NewsArticleForm mode="create" />
    </Stack>
  );
}
