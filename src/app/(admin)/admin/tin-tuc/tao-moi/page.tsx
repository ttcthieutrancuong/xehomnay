import { AdminPageBreadcrumb } from "@/components/admin/admin-page-breadcrumb";
import { NewsArticleForm } from "@/features/news/components/news-article-form";
import { Stack, Title } from "@mantine/core";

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
      <Title order={1} size="h2" c="blue.9">
        Tạo bài viết
      </Title>
      <NewsArticleForm mode="create" />
    </Stack>
  );
}
