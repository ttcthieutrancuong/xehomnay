import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NewsArticleTable } from "@/features/news/components/news-article-table";
import { Button, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";

export const metadata = { title: "Tin tức" };

export default function AdminNewsPage() {
  return (
    <Stack gap="lg">
      <AdminPageHeader
        title="Tin tức"
        description="Soạn, xem trước và quản lý trạng thái các bài viết."
        actions={
          <Button
            component="a"
            href="/admin/tin-tuc/tao-moi"
            leftSection={<IconPlus size={17} />}
          >
            Tạo mới
          </Button>
        }
      />
      <NewsArticleTable />
    </Stack>
  );
}
