import { NewsArticleTable } from "@/features/news/components/news-article-table";
import { Button, Group, Stack, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";

export const metadata = { title: "Tin tức" };

export default function AdminNewsPage() {
  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" gap="md" wrap="wrap">
        <Title order={1} size="h2" c="blue.9">
          Tin tức
        </Title>
        <Link href="/admin/tin-tuc/tao-moi" style={{ textDecoration: "none" }}>
          <Button leftSection={<IconPlus size={17} />}>Tạo mới</Button>
        </Link>
      </Group>
      <NewsArticleTable />
    </Stack>
  );
}
